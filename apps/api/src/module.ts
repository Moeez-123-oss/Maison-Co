import {Module,Controller,Get,Post,Body,Param,Query,Patch,Delete,NotFoundException,UnauthorizedException,ForbiddenException,BadRequestException,Req,Inject} from '@nestjs/common';
import {ConfigModule,ConfigService} from '@nestjs/config';
import {MongooseModule,InjectModel,Prop,Schema,SchemaFactory} from '@nestjs/mongoose';
import {Model,HydratedDocument} from 'mongoose';
import {JwtModule,JwtService} from '@nestjs/jwt';
import {ThrottlerModule,ThrottlerGuard} from '@nestjs/throttler';
import {APP_GUARD} from '@nestjs/core';
import * as bcrypt from 'bcrypt';
import {IsEmail,IsString,MinLength,IsNumber,Min,IsOptional,IsArray,IsBoolean,IsInt,ArrayMinSize,ValidateNested,MaxLength,Matches} from 'class-validator';
import {Type} from 'class-transformer';

@Schema({timestamps:true}) class User { @Prop({required:true,trim:true,maxlength:100}) name:string; @Prop({required:true,unique:true,lowercase:true,index:true}) email:string; @Prop({required:true,select:false}) passwordHash:string; @Prop({default:'customer',enum:['customer','admin']}) role:string; }
const UserSchema=SchemaFactory.createForClass(User); type UserDoc=HydratedDocument<User>;
@Schema({timestamps:true}) class Product { @Prop({required:true,trim:true,maxlength:160}) name:string; @Prop({required:true,unique:true,index:true}) slug:string; @Prop({required:true,maxlength:5000}) description:string; @Prop({required:true,min:0}) price:number; @Prop({default:0,min:0}) stock:number; @Prop({required:true,index:true}) category:string; @Prop({type:[String],default:[]}) images:string[]; @Prop({default:false}) featured:boolean; @Prop({default:true,index:true}) active:boolean; }
const ProductSchema=SchemaFactory.createForClass(Product); type ProductDoc=HydratedDocument<Product>;
@Schema({timestamps:true}) class Order { @Prop({required:true,index:true}) userId:string; @Prop({type:Array,required:true}) items:any[]; @Prop({required:true,min:0}) subtotal:number; @Prop({required:true,min:0}) shipping:number; @Prop({required:true,min:0}) total:number; @Prop({required:true}) shippingAddress:any; @Prop({default:'pending',enum:['pending','confirmed','processing','shipped','delivered','cancelled']}) status:string; @Prop({default:'unpaid',enum:['unpaid','paid','refunded']}) paymentStatus:string; @Prop({default:'cod',enum:['cod']}) paymentMethod:string; }
const OrderSchema=SchemaFactory.createForClass(Order);
class RegisterDto { @IsString() @MaxLength(100) name:string; @IsEmail() email:string; @IsString() @MinLength(10) @MaxLength(100) password:string; }
class LoginDto { @IsEmail() email:string; @IsString() @MinLength(1) password:string; }
class ProductDto { @IsString() @MaxLength(160) name:string; @IsString() @Matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/) slug:string; @IsString() @MaxLength(5000) description:string; @Type(()=>Number) @IsNumber() @Min(0) price:number; @IsString() category:string; @IsOptional() @IsArray() @IsString({each:true}) images?:string[]; @IsOptional() @Type(()=>Number) @IsInt() @Min(0) stock?:number; @IsOptional() @IsBoolean() featured?:boolean; }
class OrderLineDto { @IsString() productId:string; @Type(()=>Number) @IsInt() @Min(1) quantity:number; }
class AddressDto { @IsString() @MaxLength(100) name:string; @IsString() @Matches(/^[+0-9 ()-]{7,20}$/) phone:string; @IsString() @MaxLength(300) address:string; @IsString() @MaxLength(80) city:string; }
class CheckoutDto { @IsArray() @ArrayMinSize(1) @ValidateNested({each:true}) @Type(()=>OrderLineDto) items:OrderLineDto[]; @ValidateNested() @Type(()=>AddressDto) shippingAddress:AddressDto; }
class StatusDto { @IsString() status:'confirmed'|'processing'|'shipped'|'delivered'|'cancelled'; }
function token(req:any,jwt:JwtService){const h=req.headers.authorization||'';if(!h.startsWith('Bearer '))throw new UnauthorizedException('Sign in required');try{return jwt.verify(h.slice(7));}catch{throw new UnauthorizedException('Session expired. Sign in again.');}}
function admin(req:any,jwt:JwtService){const u=token(req,jwt);if(u.role!=='admin')throw new ForbiddenException('Administrator access required');return u;}
@Controller('health') class HealthController {@Get() health(){return {status:'ok',service:'maison-api',at:new Date().toISOString()};}}
@Controller('auth') class AuthController {
 constructor(@InjectModel(User.name) private users:Model<UserDoc>,private jwt:JwtService){}
 @Post('register') async register(@Body() dto:RegisterDto){const email=dto.email.toLowerCase().trim();if(await this.users.exists({email}))throw new BadRequestException('Email already registered');const user=await this.users.create({name:dto.name.trim(),email,passwordHash:await bcrypt.hash(dto.password,12)});return this.issue(user);}
 @Post('login') async login(@Body() dto:LoginDto){const user=await this.users.findOne({email:dto.email.toLowerCase().trim()}).select('+passwordHash');if(!user||!await bcrypt.compare(dto.password,user.passwordHash))throw new UnauthorizedException('Invalid email or password');return this.issue(user);}
 private issue(u:UserDoc){return {accessToken:this.jwt.sign({sub:u.id,email:u.email,role:u.role}),user:{id:u.id,name:u.name,email:u.email,role:u.role}};}
}
@Controller('products') class ProductsController {
 constructor(@InjectModel(Product.name) private products:Model<ProductDoc>,private jwt:JwtService){}
 @Get() async list(@Query() q:any){const filter:any={active:true};if(q.category)filter.category=q.category;if(q.search)filter.name={$regex:String(q.search).slice(0,80).replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),$options:'i'};const page=Math.max(1,Number(q.page)||1),limit=Math.min(48,Math.max(1,Number(q.limit)||12));const [items,total]=await Promise.all([this.products.find(filter).sort(q.sort==='price-asc'?{price:1}:q.sort==='price-desc'?{price:-1}:{createdAt:-1}).skip((page-1)*limit).limit(limit).lean(),this.products.countDocuments(filter)]);return {items,total,page,limit,pages:Math.ceil(total/limit)};}
 @Get(':slug') async one(@Param('slug') slug:string){const p=await this.products.findOne({slug,active:true}).lean();if(!p)throw new NotFoundException('Product not found');return p;}
 @Post() async create(@Body() dto:ProductDto,@Req() req:any){admin(req,this.jwt);return this.products.create(dto);}
 @Patch(':id') async update(@Param('id') id:string,@Body() dto:Partial<ProductDto>,@Req() req:any){admin(req,this.jwt);const p=await this.products.findByIdAndUpdate(id,dto,{new:true,runValidators:true});if(!p)throw new NotFoundException('Product not found');return p;}
 @Delete(':id') async remove(@Param('id') id:string,@Req() req:any){admin(req,this.jwt);const p=await this.products.findByIdAndUpdate(id,{active:false},{new:true});if(!p)throw new NotFoundException('Product not found');return {success:true};}
}
@Controller('orders') class OrdersController {
 constructor(@InjectModel(Order.name) private orders:Model<any>,@InjectModel(Product.name) private products:Model<ProductDoc>,private jwt:JwtService){}
 @Get() async list(@Req() req:any){const u=token(req,this.jwt);return this.orders.find({userId:u.sub}).sort({createdAt:-1}).lean();}
 @Get(':id') async one(@Param('id') id:string,@Req() req:any){const u=token(req,this.jwt);const o=await this.orders.findOne({_id:id,userId:u.sub}).lean();if(!o)throw new NotFoundException('Order not found');return o;}
 @Post() async checkout(@Body() body:CheckoutDto,@Req() req:any){const u=token(req,this.jwt);const grouped=new Map<string,number>();for(const line of body.items)grouped.set(line.productId,(grouped.get(line.productId)||0)+line.quantity);if(grouped.size>30)throw new BadRequestException('Maximum 30 distinct products per order');const reserved:any[]=[];const items:any[]=[];try{for(const [productId,qty] of grouped){const p=await this.products.findOneAndUpdate({_id:productId,active:true,stock:{$gte:qty}},{$inc:{stock:-qty}},{new:true});if(!p)throw new BadRequestException('A product is unavailable or has insufficient stock');reserved.push({id:p.id,qty});items.push({productId:p.id,name:p.name,unitPrice:p.price,quantity:qty});}const subtotal=items.reduce((s,x)=>s+x.unitPrice*x.quantity,0);const shipping=subtotal>=10000?0:250;return await this.orders.create({userId:u.sub,items,subtotal,shipping,total:subtotal+shipping,shippingAddress:body.shippingAddress,paymentMethod:'cod',paymentStatus:'unpaid'});}catch(e){for(const r of reserved)await this.products.updateOne({_id:r.id},{$inc:{stock:r.qty}});throw e;}}
 @Get('admin/all') async adminList(@Req() req:any){admin(req,this.jwt);return this.orders.find().sort({createdAt:-1}).limit(500).lean();}
 @Patch('admin/:id/status') async updateStatus(@Param('id') id:string,@Body() dto:StatusDto,@Req() req:any){admin(req,this.jwt);const allowed=['confirmed','processing','shipped','delivered','cancelled'];if(!allowed.includes(dto.status))throw new BadRequestException('Invalid order status');const o=await this.orders.findByIdAndUpdate(id,{status:dto.status},{new:true});if(!o)throw new NotFoundException('Order not found');return o;}
}
@Module({imports:[ConfigModule.forRoot({isGlobal:true}),ThrottlerModule.forRoot([{ttl:60000,limit:100}]),MongooseModule.forRootAsync({imports:[ConfigModule],inject:[ConfigService],useFactory:(c:ConfigService)=>({uri:c.getOrThrow<string>('MONGODB_URI')})}),MongooseModule.forFeature([{name:User.name,schema:UserSchema},{name:Product.name,schema:ProductSchema},{name:Order.name,schema:OrderSchema}]),JwtModule.registerAsync({imports:[ConfigModule],inject:[ConfigService],useFactory:(c:ConfigService)=>{const secret=c.getOrThrow<string>('JWT_SECRET');if(secret.length<32)throw new Error('JWT_SECRET must contain at least 32 characters');return {secret,signOptions:{expiresIn:'15m'}};}})],controllers:[HealthController,AuthController,ProductsController,OrdersController],providers:[{provide:APP_GUARD,useClass:ThrottlerGuard}]}) export class AppModule{}
import {Module,Controller,Get,Post,Body,Param,Query,Patch,Delete,NotFoundException,UnauthorizedException,Req} from '@nestjs/common';
import {ConfigModule} from '@nestjs/config';
import {MongooseModule,InjectModel,Prop,Schema,SchemaFactory} from '@nestjs/mongoose';
import {Model,HydratedDocument} from 'mongoose';
import {JwtModule,JwtService} from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import {IsEmail,IsString,MinLength,IsNumber,Min,IsOptional,IsArray,IsBoolean} from 'class-validator';

@Schema({timestamps:true}) class User { @Prop({required:true}) name:string; @Prop({required:true,unique:true,lowercase:true}) email:string; @Prop({required:true,select:false}) passwordHash:string; @Prop({default:'customer',enum:['customer','admin']}) role:string; }
const UserSchema=SchemaFactory.createForClass(User); type UserDoc=HydratedDocument<User>;
@Schema({timestamps:true}) class Product { @Prop({required:true}) name:string; @Prop({required:true,unique:true}) slug:string; @Prop({required:true}) description:string; @Prop({required:true,min:0}) price:number; @Prop({default:0,min:0}) stock:number; @Prop({required:true,index:true}) category:string; @Prop({type:[String],default:[]}) images:string[]; @Prop({default:false}) featured:boolean; @Prop({default:true}) active:boolean; }
const ProductSchema=SchemaFactory.createForClass(Product); type ProductDoc=HydratedDocument<Product>;
@Schema({timestamps:true}) class Order { @Prop({required:true,index:true}) userId:string; @Prop({type:Array,required:true}) items:any[]; @Prop({required:true}) total:number; @Prop({required:true}) shippingAddress:any; @Prop({default:'pending'}) status:string; @Prop({default:'unpaid'}) paymentStatus:string; }
const OrderSchema=SchemaFactory.createForClass(Order);
class RegisterDto { @IsString() name:string; @IsEmail() email:string; @IsString() @MinLength(8) password:string; }
class ProductDto { @IsString() name:string; @IsString() slug:string; @IsString() description:string; @IsNumber() @Min(0) price:number; @IsString() category:string; @IsOptional() @IsArray() images?:string[]; @IsOptional() @IsNumber() @Min(0) stock?:number; @IsOptional() @IsBoolean() featured?:boolean; }
@Controller('health') class HealthController {@Get() health(){return {status:'ok',service:'maison-api',at:new Date().toISOString()};}}
@Controller('auth') class AuthController {
 constructor(@InjectModel(User.name) private users:Model<UserDoc>,private jwt:JwtService){}
 @Post('register') async register(@Body() dto:RegisterDto){const email=dto.email.toLowerCase().trim();if(await this.users.exists({email}))throw new UnauthorizedException('Email already registered');const user=await this.users.create({name:dto.name,email,passwordHash:await bcrypt.hash(dto.password,12)});return this.issue(user);}
 @Post('login') async login(@Body() dto:any){const user=await this.users.findOne({email:String(dto.email).toLowerCase()}).select('+passwordHash');if(!user||!await bcrypt.compare(dto.password,user.passwordHash))throw new UnauthorizedException('Invalid email or password');return this.issue(user);}
 private issue(u:UserDoc){return {accessToken:this.jwt.sign({sub:u.id,email:u.email,role:u.role}),user:{id:u.id,name:u.name,email:u.email,role:u.role}};}
}
@Controller('products') class ProductsController {
 constructor(@InjectModel(Product.name) private products:Model<ProductDoc>,private jwt:JwtService){}
 @Get() async list(@Query() q:any){const filter:any={active:true};if(q.category)filter.category=q.category;if(q.search)filter.name={$regex:String(q.search).slice(0,80),$options:'i'};const page=Math.max(1,Number(q.page)||1),limit=Math.min(48,Math.max(1,Number(q.limit)||12));const [items,total]=await Promise.all([this.products.find(filter).sort(q.sort==='price-asc'?{price:1}:q.sort==='price-desc'?{price:-1}:{createdAt:-1}).skip((page-1)*limit).limit(limit),this.products.countDocuments(filter)]);return {items,total,page,limit,pages:Math.ceil(total/limit)};}
 @Get(':slug') async one(@Param('slug') slug:string){const p=await this.products.findOne({slug,active:true});if(!p)throw new NotFoundException('Product not found');return p;}
 @Post() async create(@Body() dto:ProductDto,@Req() req:any){this.admin(req);return this.products.create(dto);}
 @Patch(':id') async update(@Param('id') id:string,@Body() dto:Partial<ProductDto>,@Req() req:any){this.admin(req);const p=await this.products.findByIdAndUpdate(id,dto,{new:true,runValidators:true});if(!p)throw new NotFoundException();return p;}
 @Delete(':id') async remove(@Param('id') id:string,@Req() req:any){this.admin(req);await this.products.findByIdAndUpdate(id,{active:false});return {success:true};}
 private admin(req:any){const h=req.headers.authorization||'';try{const u=this.jwt.verify(h.replace(/^Bearer /,''));if(!h.startsWith('Bearer ')||u.role!=='admin')throw 0;}catch{throw new UnauthorizedException('Admin access required');}}
}
@Controller('orders') class OrdersController {
 constructor(@InjectModel(Order.name) private orders:Model<any>,@InjectModel(Product.name) private products:Model<ProductDoc>,private jwt:JwtService){}
 @Get() async list(@Req() req:any){const u=this.customer(req);return this.orders.find({userId:u.sub}).sort({createdAt:-1});}
 @Post() async checkout(@Body() body:any,@Req() req:any){const u=this.customer(req);if(!Array.isArray(body.items)||!body.items.length||!body.shippingAddress?.name||!body.shippingAddress?.phone||!body.shippingAddress?.address)throw new UnauthorizedException('Cart and shipping details required');const items=[];for(const line of body.items){const p=await this.products.findById(line.productId);const qty=Number(line.quantity);if(!p||!p.active||!Number.isInteger(qty)||qty<1||qty>p.stock)throw new UnauthorizedException('Product unavailable or insufficient stock');items.push({productId:p.id,name:p.name,unitPrice:p.price,quantity:qty});}const subtotal=items.reduce((s:any,x:any)=>s+x.unitPrice*x.quantity,0);const shipping=subtotal>=10000?0:250;return this.orders.create({userId:u.sub,items,total:subtotal+shipping,shippingAddress:body.shippingAddress});}
 private customer(req:any){try{const h=req.headers.authorization||'';if(!h.startsWith('Bearer '))throw 0;return this.jwt.verify(h.slice(7));}catch{throw new UnauthorizedException();}}
}
@Module({imports:[ConfigModule.forRoot({isGlobal:true}),MongooseModule.forRoot(process.env.MONGODB_URI||'mongodb://127.0.0.1:27017/maison'),MongooseModule.forFeature([{name:User.name,schema:UserSchema},{name:Product.name,schema:ProductSchema},{name:Order.name,schema:OrderSchema}]),JwtModule.register({secret:process.env.JWT_SECRET||'local-development-secret-change-this-32chars',signOptions:{expiresIn:'15m'}})],controllers:[HealthController,AuthController,ProductsController,OrdersController]}) export class AppModule{}
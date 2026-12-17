import 'reflect-metadata';
import {ValidationPipe} from '@nestjs/common';
import {NestFactory} from '@nestjs/core';
import {SwaggerModule,DocumentBuilder} from '@nestjs/swagger';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import {AppModule} from './module';
async function bootstrap(){
 const app=await NestFactory.create(AppModule,{bodyParser:true});
 const production=process.env.NODE_ENV==='production';
 const secret=process.env.JWT_SECRET||'';
 const mongo=process.env.MONGODB_URI||'';
 const origins=(process.env.WEB_ORIGIN||'').split(',').map(x=>x.trim()).filter(Boolean);
 if(production&&(secret.length<32||!mongo||origins.length===0))throw new Error('Production requires JWT_SECRET (32+ chars), MONGODB_URI and WEB_ORIGIN.');
 app.setGlobalPrefix('api');
 app.use(helmet({crossOriginResourcePolicy:{policy:'cross-origin'}}));
 app.use(cookieParser());
 app.use((req:any,res:any,next:any)=>{const origin=req.headers.origin;if(origin&&origins.length&&!origins.includes(origin))return res.status(403).json({statusCode:403,message:'Origin not allowed'});next();});
 app.enableCors({origin:origins.length?origins:false,credentials:true,methods:['GET','POST','PATCH','DELETE','OPTIONS'],allowedHeaders:['Content-Type','Authorization']});
 app.useGlobalPipes(new ValidationPipe({whitelist:true,forbidNonWhitelisted:true,transform:true,transformOptions:{enableImplicitConversion:true}}));
 app.enableShutdownHooks();
 const config=new DocumentBuilder().setTitle('Maison & Co. Commerce API').setDescription('Storefront, customer, catalogue and order API').setVersion('1.0.0').addBearerAuth().build();
 if(!production)SwaggerModule.setup('docs',app,SwaggerModule.createDocument(app,config));
 await app.listen(Number(process.env.PORT||process.env.API_PORT)||4000,'0.0.0.0');
}
bootstrap().catch(error=>{process.stderr.write(String(error?.stack||error)+'\\n');process.exit(1);});

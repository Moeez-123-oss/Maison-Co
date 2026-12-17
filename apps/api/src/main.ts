import 'reflect-metadata';
import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import helmet from 'helmet';
import { AppModule } from './module';
async function bootstrap(){
 const app=await NestFactory.create(AppModule);
 app.setGlobalPrefix('api'); app.use(helmet());
 app.enableCors({origin:(process.env.WEB_ORIGIN||'http://localhost:3000').split(','),credentials:true});
 app.useGlobalPipes(new ValidationPipe({whitelist:true,forbidNonWhitelisted:true,transform:true}));
 const config=new DocumentBuilder().setTitle('Maison Commerce API').setVersion('1.0').addBearerAuth().build();
 SwaggerModule.setup('docs',app,SwaggerModule.createDocument(app,config));
 await app.listen(process.env.API_PORT||4000);
}
bootstrap();
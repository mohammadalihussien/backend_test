import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Enable validation
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: false, // Allow extra properties (like 'images' from multipart form data)
      forbidNonWhitelisted: false,
      transform: true,
    }),
  );

  // Enable CORS
  app.enableCors();

  // Serve static files for uploaded images
  const express = require('express');
  app.use('/uploads', express.static('uploads'));

  // Swagger configuration
  const config = new DocumentBuilder()
    .setTitle('E-Commerce Backend API')
    .setDescription('Backend API for e-commerce platform with DDD architecture. Supports user authentication with JWT, role-based access control, and product management with multi-image handling.')
    .setVersion('1.0')
    .addTag('Authentication', 'User registration and login endpoints')
    .addTag('Products', 'Product management endpoints (MERCHANT only)')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        name: 'JWT',
        description: 'Enter JWT token',
        in: 'header',
      },
      'JWT-auth',
    )
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document);

  const port = process.env.PORT || 3000;
  await app.listen(port);
  console.log(`Application is running on: http://localhost:${port}`);
  console.log(`Swagger documentation available at: http://localhost:${port}/api`);
}
bootstrap();


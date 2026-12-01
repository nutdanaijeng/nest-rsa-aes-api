import { INestApplication } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AllExceptionsFilter } from './common/http-exception.filter';
import { createValidationPipe } from './common/validation.pipe';

/** Shared by main.ts and the HTTP tests so both run the same setup. */
export function setupApp(app: INestApplication): void {
  app.useGlobalPipes(createValidationPipe());
  app.useGlobalFilters(new AllExceptionsFilter());

  const config = new DocumentBuilder()
    .setTitle('Encrypt / Decrypt API')
    .setDescription('Hybrid encryption with AES-256-GCM and RSA')
    .setVersion('1.0')
    .build();
  SwaggerModule.setup('api-docs', app, SwaggerModule.createDocument(app, config));
}

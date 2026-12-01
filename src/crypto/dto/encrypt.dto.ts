import { ApiProperty } from '@nestjs/swagger';
import { IsDefined, IsString, MaxLength } from 'class-validator';

export class EncryptRequestDto {
  @ApiProperty({ description: 'Text to encrypt (0 - 2000 characters)', maxLength: 2000, example: 'hello world' })
  @IsDefined()
  @IsString()
  @MaxLength(2000)
  payload: string;
}

export class EncryptResultDto {
  @ApiProperty({ description: 'AES key encrypted with the RSA private key (base64)' })
  data1: string;

  @ApiProperty({ description: 'Payload encrypted with the AES key (base64 of iv + auth tag + ciphertext)' })
  data2: string;
}

export class EncryptResponseDto {
  @ApiProperty({ example: true })
  successful: boolean;

  @ApiProperty({ example: '' })
  error_code: string;

  @ApiProperty({ type: EncryptResultDto, nullable: true })
  data: EncryptResultDto | null;
}

import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class DecryptRequestDto {
  @ApiProperty({ description: 'data1 from /get-encrypt-data' })
  @IsString()
  @IsNotEmpty()
  data1: string;

  @ApiProperty({ description: 'data2 from /get-encrypt-data' })
  @IsString()
  @IsNotEmpty()
  data2: string;
}

export class DecryptResultDto {
  @ApiProperty({ example: 'hello world' })
  payload: string;
}

export class DecryptResponseDto {
  @ApiProperty({ example: true })
  successful: boolean;

  @ApiProperty({ example: '' })
  error_code: string;

  @ApiProperty({ type: DecryptResultDto, nullable: true })
  data: DecryptResultDto | null;
}

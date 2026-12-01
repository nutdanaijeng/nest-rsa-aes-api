import { ApiProperty } from '@nestjs/swagger';

export class ErrorResponseDto {
  @ApiProperty({ example: false })
  successful: boolean;

  @ApiProperty({ example: 'INVALID_REQUEST' })
  error_code: string;

  @ApiProperty({ example: null, nullable: true, type: Object })
  data: null;
}

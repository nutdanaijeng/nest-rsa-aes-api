import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { ApiBadRequestResponse, ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { ApiResponse, ok } from '../common/api-response';
import { CryptoService } from './crypto.service';
import { DecryptRequestDto, DecryptResponseDto, DecryptResultDto } from './dto/decrypt.dto';
import { EncryptRequestDto, EncryptResponseDto, EncryptResultDto } from './dto/encrypt.dto';
import { ErrorResponseDto } from './dto/error-response.dto';

@ApiTags('crypto')
@Controller()
export class CryptoController {
  constructor(private readonly cryptoService: CryptoService) {}

  @Post('get-encrypt-data')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Encrypt payload with a random AES key, then encrypt the AES key with the RSA private key' })
  @ApiOkResponse({ type: EncryptResponseDto })
  @ApiBadRequestResponse({ type: ErrorResponseDto, description: 'payload missing, not a string, or longer than 2000 characters' })
  encrypt(@Body() body: EncryptRequestDto): ApiResponse<EncryptResultDto> {
    return ok(this.cryptoService.encrypt(body.payload));
  }

  @Post('get-decrypt-data')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Decrypt the AES key with the RSA public key, then decrypt the payload' })
  @ApiOkResponse({ type: DecryptResponseDto })
  @ApiBadRequestResponse({ type: ErrorResponseDto, description: 'Invalid request (INVALID_REQUEST) or data cannot be decrypted (DECRYPT_FAILED)' })
  decrypt(@Body() body: DecryptRequestDto): ApiResponse<DecryptResultDto> {
    return ok({ payload: this.cryptoService.decrypt(body.data1, body.data2) });
  }
}

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class PaginationMetaSwaggerDto {
  @ApiProperty({ example: 1 })
  page!: number;

  @ApiProperty({ example: 10 })
  limit!: number;

  @ApiProperty({ example: 25 })
  total!: number;

  @ApiProperty({ example: 3 })
  totalPages!: number;
}

export class ValidationErrorDetailSwaggerDto {
  @ApiProperty({ example: 'email' })
  field!: string;

  @ApiProperty({ example: 'Please provide a valid email address' })
  message!: string;
}

export class ApiErrorSwaggerDto {
  @ApiProperty({ example: false })
  success!: false;

  @ApiProperty({ example: 400 })
  statusCode!: number;

  @ApiProperty({ example: 'Validation failed' })
  message!: string;

  @ApiPropertyOptional({ type: [ValidationErrorDetailSwaggerDto] })
  errors?: ValidationErrorDetailSwaggerDto[];

  @ApiProperty({ example: '2026-12-08T10:30:00.000Z' })
  timestamp!: string;

  @ApiProperty({ example: '/users' })
  path!: string;
}

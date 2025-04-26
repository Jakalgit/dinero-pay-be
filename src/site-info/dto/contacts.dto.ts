import { IsNotEmpty } from "class-validator";

export class ContactsDto {

  @IsNotEmpty()
  telegramAccount: string;

  @IsNotEmpty()
  contactEmail: string;

  @IsNotEmpty()
  address: string;
}
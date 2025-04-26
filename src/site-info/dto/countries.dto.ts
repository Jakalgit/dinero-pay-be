import { IsNotEmpty } from "class-validator";

export class CountriesDto {

  @IsNotEmpty()
  countries: string[];
}
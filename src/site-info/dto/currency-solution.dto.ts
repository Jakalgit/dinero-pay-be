import { IsString, Length } from "class-validator";

export class CurrencySolutionDto {
  id: number;

  @IsString()
  @Length(1, 12, {message: "Currency name must be equal or greater than 1 characters and less than 12 characters."})
  currency: string;

  tariff: string;
  minMaxPayIn: string;
  minMaxPayOut: string;
  trafficType: string;
  settlementUSDT: string;
  settlementPeriod: string;
  methods: string;
}
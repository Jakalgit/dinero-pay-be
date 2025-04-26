import { Body, Controller, Delete, Get, Param, Post } from "@nestjs/common";
import { SiteInfoService } from "./site-info.service";
import { ContactsDto } from "./dto/contacts.dto";
import { CountriesDto } from "./dto/countries.dto";
import { CurrencySolutionDto } from "./dto/currency-solution.dto";

@Controller('site-info')
export class SiteInfoController {
  constructor(private readonly siteInfoService: SiteInfoService) {}

  @Get('all')
  getInfo() {
    return this.siteInfoService.getInfo();
  }

  @Post('/updateContacts')
  updateContacts(@Body() dto: ContactsDto) {
    return this.siteInfoService.updateContacts(dto);
  }

  @Post('/updateCountries')
  updateCountries(@Body() dto: CountriesDto) {
    return this.siteInfoService.updateCountries(dto);
  }

  @Post('/updateCurrencySolution')
  updateCurrencySolution(@Body() dto: CurrencySolutionDto) {
    return this.siteInfoService.updateCurrencySolution(dto);
  }

  @Delete('/deleteCurrencySolution/:id')
  deleteCurrencySolution(@Param('id') id: number) {
    return this.siteInfoService.deleteCurrencySolution(id);
  }
}

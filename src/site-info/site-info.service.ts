import { BadRequestException, Injectable, OnModuleInit } from "@nestjs/common";
import { InjectModel } from "@nestjs/sequelize";
import { CurrencySolution } from "./models/currency-solution.model";
import { Country } from "./models/country.model";
import { Contact } from "./models/contacts.model";
import { ContactsDto } from "./dto/contacts.dto";
import { CountriesDto } from "./dto/countries.dto";
import { CurrencySolutionDto } from "./dto/currency-solution.dto";
import { Sequelize } from "sequelize-typescript";

@Injectable()
export class SiteInfoService implements OnModuleInit {

  constructor(
    @InjectModel(CurrencySolution)
    private readonly currencySolutionRepository: typeof CurrencySolution,
    @InjectModel(Country)
    private readonly countryRepository: typeof Country,
    @InjectModel(Contact)
    private readonly contactRepository: typeof Contact,
    private readonly sequelize: Sequelize,
  )
  {}

  async onModuleInit(): Promise<void> {
    const candidate = await this.contactRepository.findOne();

    if (!candidate) {
      await this.contactRepository.create({
        address: '',
        telegramAccount: '',
        contactEmail: '',
      });
    }
  }

  async updateContacts(dto: ContactsDto) {
    const instance = await this.contactRepository.findOne();

    const updateData = Object.entries(dto).reduce((acc, [key, value]) => {
      if (instance.dataValues[key] !== value) {
        acc[key] = value;
      }
      return acc;
    }, {});

    if (Object.keys(updateData).length) {
      await instance.update(updateData);
    }
  }

  async updateCountries(dto: CountriesDto) {
    const transaction = await this.sequelize.transaction();

    try {
      await this.countryRepository.destroy({where: {}, transaction});

      const countriesForCreate = dto.countries.map(value => {
        if (value.length === 2) {
          return {
            isoCode: value,
          }
        }
      });
      await this.countryRepository.bulkCreate(countriesForCreate, {transaction});

      await transaction.commit();
    } catch (e) {
      await transaction.rollback();
      throw e;
    }
  }

  async updateCurrencySolution(dto: CurrencySolutionDto) {
    const { id, ...rest } = dto;

    if (rest.currency.length < 1 || rest.currency.length > 12) {
      throw new BadRequestException("Currency name must be equal or greater than 1 characters and less than 12 characters.");
    }

    let currencySolution = null;

    if (typeof dto.id === "number") {
      currencySolution = await this.currencySolutionRepository.findOne(
        {where: {id: dto.id}}
      );
    }

    if (currencySolution) {
      await currencySolution.update({
        ...rest,
      });
    } else {
      if (await this.currencySolutionRepository.findOne({where: {currency: dto.currency}})) {
        throw new BadRequestException("Currency name must unique");
      }
      await this.currencySolutionRepository.create(rest);
    }
  }

  async deleteCurrencySolution(id: number) {
    await this.currencySolutionRepository.destroy({where: {id}})
  }

  async getInfo() {
    const [currencySolutions, countries, contacts] = await Promise.all([
      await this.currencySolutionRepository.findAll({
        raw: true,
        attributes: { exclude: ['createdAt', 'updatedAt'] },
      }),
      await this.countryRepository.findAll({ raw: true }),
      await this.contactRepository.findOne({ raw: true }),
    ]);

    return {
      currencySolutions,
      countries: countries.map(el => el.isoCode),
      contacts: {
        telegramAccount: contacts?.telegramAccount,
        contactEmail: contacts?.contactEmail,
        address: contacts?.address,
      }
    }
  }
}

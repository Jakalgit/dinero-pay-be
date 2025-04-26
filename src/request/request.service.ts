import { Injectable } from '@nestjs/common';
import { SendRequestDto } from "./dto/send-request.dto";
import * as TelegramBot from 'node-telegram-bot-api';
import { ConfigService } from "@nestjs/config";

@Injectable()
export class RequestService {
  private bot: TelegramBot;
  private readonly chatId: string;

  constructor(
    private configService: ConfigService
  ) {
    const token = this.configService.get<string>('BOT_TOKEN');
    const SENDING_IDS = this.configService.get<string>('CHAT_ID');

    this.chatId = JSON.parse(SENDING_IDS);

    if (!token || !this.chatId) {
      throw new Error('Telegram credentials error');
    }

    this.bot = new TelegramBot(token, { polling: false });
  }

  async sendRequest(dto: SendRequestDto) {
    try {
      const text =
        `<b>У вас новая заявка:</b>\n` +
        `Название проекта: <b>${dto.projectName}</b>\n` +
        `Идентификатор заявителя: <b>${dto.identifier}</b>\n` +
        `Тип заявки: <b>${dto.requestType}</b>`;

      await this.bot.sendMessage(Number(this.chatId), text.toString(), { parse_mode: "HTML" });

      return {
        success: true,
      }
    } catch (error) {
      console.error(error);
      return {
        success: false,
      }
    }
  }
}

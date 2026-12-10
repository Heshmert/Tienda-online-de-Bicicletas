import ContactRepository, { Contact, MessageWithContact } from '../repositories/ContactRepository';
import MailerService from './MailerService';
import PaymentRepository, { PaymentRecord } from '../repositories/PaymentRepository';

export interface AdminDashboard {
    allContacts: Contact[];
    pendingContacts: MessageWithContact[];
    repliedContacts: MessageWithContact[];
    payments: PaymentRecord[];
}

export type ReplyResult =
    | { status: 'invalid_id'; messageId: number }
    | { status: 'empty'; messageId: number }
    | { status: 'not_found'; messageId: number }
    | { status: 'already_replied'; messageId: number; name: string }
    | { status: 'sent'; messageId: number; name: string }
    | { status: 'error'; messageId: number };

export default class AdminService {
    constructor(
        private readonly contactRepository: ContactRepository,
        private readonly mailerService: MailerService,
        private readonly paymentRepository: PaymentRepository
    ) {}

    async getDashboard(): Promise<AdminDashboard> {
        const allContacts = await this.contactRepository.getAllContacts();
        const pendingContacts = await this.contactRepository.getMessagesByStatus('Pending');
        const repliedContacts = await this.contactRepository.getMessagesByStatus('Respondido');
        const payments = await this.paymentRepository.getAllPayments();

        return { allContacts, pendingContacts, repliedContacts, payments };
    }

    async sendReply(messageIdInput: string, replyContent: string): Promise<ReplyResult> {
        const messageId = parseInt(messageIdInput, 10);

        if (isNaN(messageId)) {
            return { status: 'invalid_id', messageId };
        }
        if (typeof replyContent !== 'string' || replyContent.trim() === '') {
            return { status: 'empty', messageId };
        }

        try {
            const message = await this.contactRepository.getMessageById(messageId);

            if (!message) {
                return { status: 'not_found', messageId };
            }
            if (message.status !== 'Pending') {
                return { status: 'already_replied', messageId, name: message.name };
            }

            const adminName = 'Admin';
            await this.mailerService.sendContactReply(
                message.email,
                message.message,
                replyContent,
                adminName,
                true
            );

            await this.contactRepository.updateMessageReplyStatus(messageId, replyContent, adminName);

            return { status: 'sent', messageId, name: message.name };
        } catch (error) {
            console.error(`Error al enviar la respuesta del mensaje ${messageId}:`, error);
            return { status: 'error', messageId };
        }
    }
}

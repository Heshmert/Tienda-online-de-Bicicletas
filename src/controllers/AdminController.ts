import { Request, Response } from 'express';

import AdminService from '../services/AdminService';

class AdminController {
    constructor(private readonly adminService: AdminService) {
        this.showAdminDashboard = this.showAdminDashboard.bind(this);
        this.sendReply = this.sendReply.bind(this);
    }

    async showAdminDashboard(req: Request, res: Response): Promise<void> {
        try {
            const dashboard = await this.adminService.getDashboard();
            res.render('administracion', {
                pageTitle: 'Panel de Administración',
                ...dashboard,
            });
        } catch (error) {
            console.error('Error al cargar el panel de administración:', error);
            req.flash('error', 'Error al cargar los datos del panel de administración.');
            res.render('administracion', {
                pageTitle: 'Panel de Administración',
                allContacts: [],
                pendingContacts: [],
                repliedContacts: [],
                payments: [],
            });
        }
    }

    async sendReply(req: Request, res: Response): Promise<void> {
        const result = await this.adminService.sendReply(req.params.messageId, req.body.replyContent ?? '');

        switch (result.status) {
            case 'invalid_id':
                req.flash('replyError', 'ID de mensaje inválido para enviar respuesta.');
                break;
            case 'empty':
                req.flash('replyError', 'El mensaje de respuesta no puede estar vacío.');
                break;
            case 'not_found':
                req.flash('replyError', `Mensaje con ID ${result.messageId} no encontrado para enviar respuesta.`);
                break;
            case 'already_replied':
                req.flash(
                    'replyWarning',
                    `El mensaje de ${result.name} (ID: ${result.messageId}) ya ha sido respondido.`
                );
                break;
            case 'sent':
                req.flash('replySuccess', `Respuesta enviada exitosamente a ${result.name}.`);
                break;
            case 'error':
                req.flash('replyError', `Error al enviar la respuesta para el mensaje con ID ${result.messageId}.`);
                break;
        }

        res.redirect('/admin');
    }
}

export default AdminController;

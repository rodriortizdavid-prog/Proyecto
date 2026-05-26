import { log } from './Logger.js?v=20260220_1';
import { NotyfService } from './notyfService.js?v=20260220_1';

export class RoleManager {

    roleCollection = [];

    setMask(data) {
        this.roleCollection = (data ?? []).map(r => ({ ROLE: r.ROLUSU_DESC, MASK: r.ROLUSU_MASK }));
    }

    getValues(roles) {
        // Sumamos las mask de los roles seleccionados
        let maskValue = 0;
        roles.forEach(role => {
            const roleData = this.roleCollection.find(r => r.ROLE === role);
            if (roleData) {
                maskValue |= Number(roleData.MASK);
            }
        });

        return maskValue;

    }

    getAllValues() {
        return this.roleCollection.map(r => r.ROLE).join(', ');
    }
}

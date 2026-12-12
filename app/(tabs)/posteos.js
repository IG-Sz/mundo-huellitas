
import { useGuardaRol } from '../../components/guardaRol';
import ListadoPosteos from '../../components/listadoPosteos';

export default function Posteos() {
    const acceso = useGuardaRol('adoptante');

    if (acceso) {
        return acceso;
    }

    return <ListadoPosteos />;
}
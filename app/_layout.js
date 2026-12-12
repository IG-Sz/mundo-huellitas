import Navigation from './navigation';
import { FavoritosProvider } from '../context/favoritosContext';
import { GlobalProvider } from '../context/GlobalContext';

export default function RootLayout() {
    return (
        <GlobalProvider>
            <FavoritosProvider>
                <Navigation />
            </FavoritosProvider>
        </GlobalProvider>
    );
}
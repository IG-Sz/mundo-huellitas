import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { Redirect } from 'expo-router';

import { useGlobalContext } from '../../hooks/useGlobalContext';

const DESTINOS = {
    refugio: '/(refugio)/posteos',
    adoptante: '/(tabs)/posteos',
};

export function useGuardaRol(permitido) {
    const { user, isAuthenticated, loadingAuth } = useGlobalContext();

    if (loadingAuth) {
        return (
            <View style={styles.espera}>
                <ActivityIndicator size="large" color="#795548" />
            </View>
        );
    }

    if (!isAuthenticated || !user) {
        return <Redirect href="/login" />;
    }

    const esRefugio = user.rol === 'refugio';
    const coincide =
        permitido === 'refugio' ? esRefugio : !esRefugio;

    if (!coincide) {
        const destino =
            permitido === 'refugio'
                ? DESTINOS.adoptante
                : DESTINOS.refugio;

        return <Redirect href={destino} />;
    }

    return null;
}

const styles = StyleSheet.create({
    espera: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#F5EEE7',
    },
});

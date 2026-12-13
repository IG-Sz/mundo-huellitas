
import { useCallback, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    FlatList,
    Image,
    Pressable,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router';

import {
    getMisAnimales,
    marcarAnimalAdoptado,
} from '../../services/animales';
import { getCurrentUser } from '../../services/authService';

const colors = {
    primary: '#795548',
    secondary: '#8A776B',
    background: '#F5EEE7',
    card: '#FFFCF8',
    soft: '#E8DDD2',
    accent: '#C98276',
};

export default function AnimalesRefugio() {
    const router = useRouter();

    const [animales, setAnimales] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState('');
    const [reloadKey, setReloadKey] = useState(0);

    useFocusEffect(
        useCallback(() => {
            let activo = true;

            const cargarAnimales = async () => {
                try {
                    setCargando(true);
                    setError('');

                    const usuario = await getCurrentUser();

                    if (!usuario?.id) {
                        router.replace('/login');
                        return;
                    }

                    // Esta pantalla carga exclusivamente animales.
                    const resultado = await getMisAnimales();

                    if (!activo) return;

                    setAnimales(resultado);
                } catch (err) {
                    console.log('Error al cargar mis animales:', err);

                    if (activo) {
                        setAnimales([]);
                        setError(
                            err.message ||
                                'No se pudieron cargar tus animales.'
                        );
                    }
                } finally {
                    if (activo) setCargando(false);
                }
            };

            cargarAnimales();

            return () => {
                activo = false;
            };
        }, [router, reloadKey])
    );

    const marcarAdoptado = (animal) => {
        Alert.alert(
            'Marcar como adoptado',
            `¿Confirmás que ${animal.nombre} ya fue adoptado?`,
            [
                {
                    text: 'Cancelar',
                    style: 'cancel',
                },
                {
                    text: 'Confirmar',
                    onPress: async () => {
                        try {
                            await marcarAnimalAdoptado(animal.id);
                            setReloadKey((k) => k + 1);
                        } catch (err) {
                            Alert.alert(
                                'Error',
                                err.message ||
                                    'No se pudo marcar como adoptado.'
                            );
                        }
                    },
                },
            ]
        );
    };

    if (cargando) {
        return (
            <SafeAreaView style={styles.centrado}>
                <ActivityIndicator
                    size="large"
                    color={colors.primary}
                />
                <Text style={styles.mensaje}>
                    Cargando tus animales...
                </Text>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView edges={['top']} style={styles.container}>
            <Text style={styles.title}>Mis animales</Text>

            <Text style={styles.subtitle}>
                Animales registrados en tu refugio
            </Text>

            {error ? (
                <View style={styles.errorBox}>
                    <Text style={styles.errorText}>{error}</Text>

                    <Pressable
                        style={styles.retryBtn}
                        onPress={() => setReloadKey((k) => k + 1)}
                    >
                        <Text style={styles.retryText}>
                            Reintentar
                        </Text>
                    </Pressable>
                </View>
            ) : (
                <FlatList
                    data={animales}
                    keyExtractor={(item) => String(item.id)}
                    contentContainerStyle={styles.lista}
                    ListEmptyComponent={
                        <View style={styles.vacio}>
                            <Ionicons
                                name="paw-outline"
                                size={40}
                                color={colors.secondary}
                            />

                            <Text style={styles.vacioTitulo}>
                                Todavía no registraste animales
                            </Text>

                            <Text style={styles.vacioTexto}>
                                Tocá el + para registrar el primero.
                            </Text>
                        </View>
                    }
                    renderItem={({ item }) => (
                        <View style={styles.card}>
                            {item.imagen ? (
                                <Image
                                    source={{ uri: item.imagen }}
                                    style={styles.image}
                                    resizeMode="cover"
                                />
                            ) : null}

                            <View style={styles.cardBody}>
                                <Text style={styles.cardTitle}>
                                    {item.nombre || 'Animal sin nombre'}
                                </Text>

                                <Text style={styles.cardMeta}>
                                    {[
                                        item.especie,
                                        item.raza,
                                        item.edad != null
                                            ? `${item.edad} años`
                                            : null,
                                        item.sexo,
                                    ]
                                        .filter(Boolean)
                                        .join(' · ')}
                                </Text>

                                {item.descripcion ? (
                                    <Text style={styles.cardText}>
                                        {item.descripcion}
                                    </Text>
                                ) : null}

                                <Text style={styles.estado}>
                                    {item.adoptado
                                        ? 'Adoptado'
                                        : 'En busca de un hogar'}
                                </Text>

                                <Pressable
                                    style={[
                                        styles.adoptadoBtn,
                                        item.adoptado &&
                                            styles.adoptadoBtnDisabled,
                                    ]}
                                    disabled={Boolean(item.adoptado)}
                                    onPress={() => marcarAdoptado(item)}
                                >
                                    <Text style={styles.botonTexto}>
                                        {item.adoptado
                                            ? 'Ya está adoptado'
                                            : 'Marcar como adoptado'}
                                    </Text>
                                </Pressable>
                            </View>
                        </View>
                    )}
                />
            )}

            <Pressable
                style={styles.fab}
                onPress={() =>
                    router.push('/(refugio)/nuevo-animal')
                }
                accessibilityLabel="Nuevo animal"
            >
                <Ionicons
                    name="add"
                    size={28}
                    color="#FFFFFF"
                />
            </Pressable>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background,
    },
    centrado: {
        flex: 1,
        backgroundColor: colors.background,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 12,
    },
    title: {
        fontSize: 22,
        fontWeight: 'bold',
        color: colors.primary,
        textAlign: 'center',
        marginTop: 8,
    },
    subtitle: {
        fontSize: 14,
        color: colors.secondary,
        textAlign: 'center',
        marginBottom: 8,
        marginTop: 4,
        paddingHorizontal: 16,
    },
    mensaje: {
        color: colors.secondary,
        fontSize: 16,
    },
    lista: {
        paddingBottom: 100,
        flexGrow: 1,
    },
    vacio: {
        alignItems: 'center',
        paddingHorizontal: 32,
        paddingTop: 48,
        gap: 10,
    },
    vacioTitulo: {
        fontSize: 17,
        fontWeight: '600',
        color: colors.primary,
        textAlign: 'center',
    },
    vacioTexto: {
        fontSize: 14,
        color: colors.secondary,
        textAlign: 'center',
    },
    errorBox: {
        margin: 16,
        padding: 16,
        borderRadius: 12,
        backgroundColor: colors.card,
        borderWidth: 1,
        borderColor: colors.accent,
        gap: 12,
    },
    errorText: {
        color: colors.accent,
        fontSize: 14,
        textAlign: 'center',
    },
    retryBtn: {
        alignSelf: 'center',
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 10,
        backgroundColor: colors.primary,
    },
    retryText: {
        color: '#FFF',
        fontWeight: '600',
    },
    card: {
        backgroundColor: colors.card,
        borderRadius: 16,
        overflow: 'hidden',
        marginHorizontal: 12,
        marginVertical: 8,
        borderWidth: 1,
        borderColor: colors.soft,
    },
    image: {
        width: '100%',
        height: 160,
        backgroundColor: colors.soft,
    },
    cardBody: {
        padding: 14,
        gap: 6,
    },
    cardTitle: {
        fontSize: 17,
        fontWeight: 'bold',
        color: colors.primary,
    },
    cardMeta: {
        fontSize: 13,
        color: colors.primary,
        fontWeight: '600',
    },
    cardText: {
        fontSize: 14,
        color: colors.secondary,
        lineHeight: 20,
    },
    estado: {
        fontSize: 13,
        color: colors.secondary,
        fontWeight: '600',
        marginTop: 4,
    },
    adoptadoBtn: {
        marginTop: 10,
        backgroundColor: colors.accent,
        borderRadius: 12,
        paddingVertical: 12,
        alignItems: 'center',
    },
    adoptadoBtnDisabled: {
        backgroundColor: colors.secondary,
    },
    botonTexto: {
        color: '#FFFFFF',
        fontWeight: 'bold',
        fontSize: 15,
    },
    fab: {
        position: 'absolute',
        right: 20,
        bottom: 24,
        width: 56,
        height: 56,
        borderRadius: 28,
        backgroundColor: colors.primary,
        alignItems: 'center',
        justifyContent: 'center',
        elevation: 4,
    },
});

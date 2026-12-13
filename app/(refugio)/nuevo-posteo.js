
import { useCallback, useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Image,
    Pressable,
    StyleSheet,
    Text,
    TextInput,
    View,
    FlatList,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';

import { getMisAnimales } from '../../services/animales';
import { crearPosteo } from '../../services/posteos';
import { subirImagen } from '../../services/imagenes';
import { getCurrentUser } from '../../services/authService';
import FormularioScroll from '../../components/formularioScroll';

const colors = {
    primary: '#795548',
    secondary: '#8A776B',
    background: '#F5EEE7',
    card: '#FFFCF8',
    soft: '#E8DDD2',
    accent: '#C98276',
};

const IMAGEN_DEFAULT =
    'https://images.unsplash.com/photo-1450778869180-41d0601e046e?auto=format&fit=crop&w=800&q=80';

export default function NuevoPosteo() {
    const router = useRouter();

    const [animales, setAnimales] = useState([]);
    const [animalSeleccionado, setAnimalSeleccionado] = useState(null);
    const [cargandoAnimales, setCargandoAnimales] = useState(true);

    const [titulo, setTitulo] = useState('');
    const [texto, setTexto] = useState('');
    const [imagenUri, setImagenUri] = useState(null);
    const [imagenMimeType, setImagenMimeType] = useState(null);
    const [publicando, setPublicando] = useState(false);

    const cargarAnimales = useCallback(async () => {
        try {
            setCargandoAnimales(true);

            const usuario = await getCurrentUser();

            if (!usuario?.id) {
                router.replace('/login');
                return;
            }

            const resultado = await getMisAnimales();

            // No permitir publicar animales que ya fueron adoptados.
            const disponibles = resultado.filter(
                (animal) => !animal.adoptado
            );

            setAnimales(disponibles);
        } catch (error) {
            Alert.alert(
                'Error',
                error.message || 'No se pudieron cargar tus animales.'
            );
        } finally {
            setCargandoAnimales(false);
        }
    }, [router]);

    useEffect(() => {
        cargarAnimales();
    }, [cargarAnimales]);

    const elegirFoto = async () => {
        try {
            const permission =
                await ImagePicker.requestMediaLibraryPermissionsAsync();

            if (!permission.granted) {
                Alert.alert(
                    'Permiso requerido',
                    'Necesitamos acceso a tu galería.'
                );
                return;
            }

            const result = await ImagePicker.launchImageLibraryAsync({
                mediaTypes: ['images'],
                allowsEditing: true,
                aspect: [4, 3],
                quality: 0.5,
            });

            if (!result.canceled) {
                const asset = result.assets[0];

                setImagenUri(asset.uri);
                setImagenMimeType(asset.mimeType || 'image/jpeg');
            }
        } catch (error) {
            Alert.alert('Error', 'No se pudo abrir la galería.');
        }
    };

    const handlePublicar = async () => {
        if (!animalSeleccionado) {
            Alert.alert(
                'Animal requerido',
                'Seleccioná un animal para publicar.'
            );
            return;
        }

        if (!titulo.trim() || !texto.trim()) {
            Alert.alert(
                'Campos incompletos',
                'Completá el título y el texto de la publicación.'
            );
            return;
        }

        try {
            setPublicando(true);

            const usuario = await getCurrentUser();

            if (!usuario?.id) {
                Alert.alert('Sesión requerida', 'Volvé a iniciar sesión.');
                router.replace('/login');
                return;
            }

            let imagen = animalSeleccionado.imagen || IMAGEN_DEFAULT;

            if (imagenUri) {
                if (/^https?:\/\//i.test(imagenUri)) {
                    imagen = imagenUri;
                } else {
                    imagen = await subirImagen(
                        imagenUri,
                        imagenMimeType
                    );
                }
            }

            await crearPosteo({
                titulo: titulo.trim(),
                texto: texto.trim(),
                imagen,
                animal_id: animalSeleccionado.id,
            });

            Alert.alert(
                'Publicación creada',
                `${titulo.trim()} ya está publicada.`,
                [
                    {
                        text: 'Ver mis posteos',
                        onPress: () =>
                            router.replace('/(refugio)/posteos'),
                    },
                ]
            );
        } catch (error) {
            Alert.alert(
                'Error al publicar',
                error.message || 'No se pudo crear la publicación.'
            );
        } finally {
            setPublicando(false);
        }
    };

    return (
        <SafeAreaView edges={['top']} style={styles.container}>
            <FormularioScroll contentContainerStyle={styles.content}>
                <Pressable
                    onPress={() => router.back()}
                    style={styles.back}
                >
                    <Ionicons
                        name="arrow-back"
                        size={22}
                        color={colors.primary}
                    />
                    <Text style={styles.backText}>Volver</Text>
                </Pressable>

                <Text style={styles.title}>Nueva publicación</Text>

                <Text style={styles.subtitle}>
                    Seleccioná un animal y contá su historia para encontrarle un hogar.
                </Text>

                <Text style={styles.label}>Seleccionar animal</Text>

                {cargandoAnimales ? (
                    <View style={styles.cargando}>
                        <ActivityIndicator
                            size="small"
                            color={colors.primary}
                        />
                        <Text style={styles.textoSecundario}>
                            Cargando tus animales...
                        </Text>
                    </View>
                ) : animales.length === 0 ? (
                    <View style={styles.sinAnimales}>
                        <Ionicons
                            name="paw-outline"
                            size={32}
                            color={colors.secondary}
                        />
                        <Text style={styles.sinAnimalesTitulo}>
                            No tenés animales disponibles
                        </Text>
                        <Text style={styles.textoSecundario}>
                            Primero tenés que registrar un animal para poder publicarlo.
                        </Text>

                        <Pressable
                            style={styles.botonRegistrar}
                            onPress={() =>
                                router.push('/(refugio)/nuevo-animal')
                            }
                        >
                            <Text style={styles.submitText}>
                                Registrar animal
                            </Text>
                        </Pressable>
                    </View>
                ) : (
                    <View style={styles.animalesContainer}>
                        {animales.map((animal) => (
                            <Pressable
                                key={String(animal.id)}
                                style={[
                                    styles.animalOption,
                                    animalSeleccionado?.id === animal.id &&
                                        styles.animalOptionActive,
                                ]}
                                onPress={() =>
                                    setAnimalSeleccionado(animal)
                                }
                            >
                                {animal.imagen ? (
                                    <Image
                                        source={{ uri: animal.imagen }}
                                        style={styles.animalImage}
                                    />
                                ) : (
                                    <View style={styles.animalImagePlaceholder}>
                                        <Ionicons
                                            name="paw"
                                            size={24}
                                            color={colors.secondary}
                                        />
                                    </View>
                                )}

                                <View style={styles.animalInfo}>
                                    <Text style={styles.animalNombre}>
                                        {animal.nombre}
                                    </Text>
                                    <Text style={styles.textoSecundario}>
                                        {animal.especie} · {animal.raza}
                                    </Text>
                                </View>

                                <Ionicons
                                    name={
                                        animalSeleccionado?.id === animal.id
                                            ? 'radio-button-on'
                                            : 'radio-button-off'
                                    }
                                    size={22}
                                    color={colors.primary}
                                />
                            </Pressable>
                        ))}
                    </View>
                )}

                <Text style={styles.label}>Título</Text>
                <TextInput
                    style={styles.input}
                    value={titulo}
                    onChangeText={setTitulo}
                    placeholder="Ej: Luna busca una familia"
                    placeholderTextColor={colors.secondary}
                />

                <Text style={styles.label}>Texto de la publicación</Text>
                <TextInput
                    style={[styles.input, styles.textArea]}
                    value={texto}
                    onChangeText={setTexto}
                    placeholder="Contá por qué este animal necesita un hogar..."
                    placeholderTextColor={colors.secondary}
                    multiline
                />

                <Text style={styles.label}>Imagen de la publicación</Text>

                <Pressable
                    style={styles.photoBox}
                    onPress={elegirFoto}
                >
                    {imagenUri ? (
                        <Image
                            source={{ uri: imagenUri }}
                            style={styles.photo}
                        />
                    ) : animalSeleccionado?.imagen ? (
                        <Image
                            source={{ uri: animalSeleccionado.imagen }}
                            style={styles.photo}
                        />
                    ) : (
                        <View style={styles.photoPlaceholder}>
                            <Ionicons
                                name="image-outline"
                                size={32}
                                color={colors.secondary}
                            />
                            <Text style={styles.photoText}>
                                Elegir foto
                            </Text>
                        </View>
                    )}
                </Pressable>

                <Text style={styles.ayudaImagen}>
                    Si no elegís otra foto, se utilizará la imagen del animal seleccionado.
                </Text>

                <Pressable
                    style={[
                        styles.submit,
                        (publicando ||
                            cargandoAnimales ||
                            animales.length === 0) &&
                            styles.submitDisabled,
                    ]}
                    onPress={handlePublicar}
                    disabled={
                        publicando ||
                        cargandoAnimales ||
                        animales.length === 0
                    }
                >
                    {publicando ? (
                        <ActivityIndicator color="#FFF" />
                    ) : (
                        <Text style={styles.submitText}>
                            Publicar
                        </Text>
                    )}
                </Pressable>
            </FormularioScroll>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background,
    },
    content: {
        padding: 16,
        paddingBottom: 40,
    },
    back: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        marginBottom: 8,
    },
    backText: {
        color: colors.primary,
        fontWeight: '600',
    },
    title: {
        fontSize: 22,
        fontWeight: 'bold',
        color: colors.primary,
        textAlign: 'center',
    },
    subtitle: {
        fontSize: 13,
        color: colors.secondary,
        textAlign: 'center',
        marginBottom: 16,
        marginTop: 4,
    },
    label: {
        fontSize: 14,
        fontWeight: '600',
        color: colors.primary,
        marginBottom: 6,
        marginTop: 12,
    },
    input: {
        backgroundColor: colors.card,
        borderWidth: 1,
        borderColor: colors.soft,
        borderRadius: 12,
        paddingHorizontal: 14,
        paddingVertical: 12,
        color: colors.primary,
        marginBottom: 4,
    },
    textArea: {
        minHeight: 110,
        textAlignVertical: 'top',
    },
    photoBox: {
        height: 180,
        borderRadius: 16,
        overflow: 'hidden',
        backgroundColor: colors.card,
        borderWidth: 1,
        borderColor: colors.soft,
        marginVertical: 8,
    },
    photo: {
        width: '100%',
        height: '100%',
    },
    photoPlaceholder: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
    },
    photoText: {
        color: colors.secondary,
    },
    animalesContainer: {
        gap: 8,
    },
    animalOption: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.card,
        borderWidth: 1,
        borderColor: colors.soft,
        borderRadius: 12,
        padding: 10,
        gap: 12,
    },
    animalOptionActive: {
        borderColor: colors.primary,
        borderWidth: 2,
    },
    animalImage: {
        width: 54,
        height: 54,
        borderRadius: 10,
    },
    animalImagePlaceholder: {
        width: 54,
        height: 54,
        borderRadius: 10,
        backgroundColor: colors.soft,
        alignItems: 'center',
        justifyContent: 'center',
    },
    animalInfo: {
        flex: 1,
        gap: 4,
    },
    animalNombre: {
        color: colors.primary,
        fontWeight: 'bold',
        fontSize: 15,
    },
    textoSecundario: {
        color: colors.secondary,
        fontSize: 13,
        textAlign: 'center',
    },
    cargando: {
        padding: 20,
        alignItems: 'center',
        gap: 8,
    },
    sinAnimales: {
        backgroundColor: colors.card,
        borderRadius: 14,
        padding: 20,
        alignItems: 'center',
        gap: 10,
        borderWidth: 1,
        borderColor: colors.soft,
    },
    sinAnimalesTitulo: {
        color: colors.primary,
        fontWeight: 'bold',
        fontSize: 16,
    },
    botonRegistrar: {
        backgroundColor: colors.primary,
        paddingHorizontal: 18,
        paddingVertical: 12,
        borderRadius: 12,
        marginTop: 6,
    },
    ayudaImagen: {
        fontSize: 12,
        color: colors.secondary,
        marginBottom: 8,
    },
    submit: {
        marginTop: 20,
        backgroundColor: colors.primary,
        borderRadius: 14,
        paddingVertical: 14,
        alignItems: 'center',
    },
    submitDisabled: {
        opacity: 0.6,
    },
    submitText: {
        color: '#FFF',
        fontWeight: 'bold',
        fontSize: 16,
    },
});

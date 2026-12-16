import { useCallback, useEffect, useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from 'expo-router';
import {
    FlatList,
    Text,
    TextInput,
    View,
    Pressable,
} from 'react-native';

import Posteo from '../posteo';
import { getPosteos } from '../../services/posteos';
import { getAnimales } from '../../services/animales';
import {
    listarRefugios,
    resumenRefugiosParaFeed,
} from '../../services/refugios';

import {
    storeData,
    getData,
} from '../../services/asyncStorage';

const CLAVE_FILTROS = 'filtrosPosteos';

const ListadoPosteos = () => {
    const [posteos, setPosteos] = useState([]);
    const [animales, setAnimales] = useState([]);
    const [refugios, setRefugios] = useState(new Map());

    const [busqueda, setBusqueda] = useState('');
    const [especieSeleccionada, setEspecieSeleccionada] = useState('Todas');
    const [edadSeleccionada, setEdadSeleccionada] = useState('Todas');
    const [sexoSeleccionado, setSexoSeleccionado] = useState('Todos');

    const [filtrosCargados, setFiltrosCargados] = useState(false);

    // Recuperar filtros guardados
    useEffect(() => {
        let activo = true;

        const cargarFiltros = async () => {
            try {
                const filtros = await getData(CLAVE_FILTROS);

                if (!activo) return;

                if (filtros) {
                    setBusqueda(filtros.busqueda ?? '');
                    setEspecieSeleccionada(
                        filtros.especieSeleccionada ?? 'Todas'
                    );
                    setEdadSeleccionada(
                        filtros.edadSeleccionada ?? 'Todas'
                    );
                    setSexoSeleccionado(
                        filtros.sexoSeleccionado ?? 'Todos'
                    );
                }
            } catch (error) {
                console.log('Error al recuperar los filtros:', error);
            } finally {
                if (activo) {
                    setFiltrosCargados(true);
                }
            }
        };

        cargarFiltros();

        return () => {
            activo = false;
        };
    }, []);

    useEffect(() => {
        if (!filtrosCargados) return;

        const guardarFiltros = async () => {
            try {
                await storeData(CLAVE_FILTROS, {
                    busqueda,
                    especieSeleccionada,
                    edadSeleccionada,
                    sexoSeleccionado,
                });
            } catch (error) {
                console.log('Error al guardar los filtros:', error);
            }
        };

        guardarFiltros();
    }, [
        filtrosCargados,
        busqueda,
        especieSeleccionada,
        edadSeleccionada,
        sexoSeleccionado,
    ]);

    useFocusEffect(
        useCallback(() => {
            let activo = true;

            Promise.all([
                getPosteos(),
                getAnimales(),
                listarRefugios(),
            ])
                .then(([posteosData, animalesData, refugiosData]) => {
                    if (!activo) return;

                    setPosteos(posteosData);
                    setAnimales(animalesData);

                    setRefugios(
                        resumenRefugiosParaFeed(
                            refugiosData,
                            posteosData,
                            animalesData
                        )
                    );
                })
                .catch((error) => {
                    console.log(
                        'Error al obtener posteos/animales:',
                        error
                    );
                });

            return () => {
                activo = false;
            };
        }, [])
    );

    const posteosFiltrados = posteos.filter((posteo) => {
        const animal = animales.find(
            (item) => String(item.id) === String(posteo.idAnimal)
        );

        const texto = busqueda.toLowerCase();

        const coincideBusqueda =
            (posteo.titulo || '').toLowerCase().includes(texto) ||
            (animal && (
                (animal.nombre || '').toLowerCase().includes(texto) ||
                (animal.especie || '').toLowerCase().includes(texto) ||
                (animal.raza || '').toLowerCase().includes(texto)
            ));

        const coincideEspecie =
            especieSeleccionada === 'Todas' ||
            (animal && animal.especie === especieSeleccionada);

        const coincideEdad =
            edadSeleccionada === 'Todas' ||
            (animal && (
                edadSeleccionada === 'Menor de 1 año'
                    ? animal.edad === 0
                    : edadSeleccionada === '1 a 3 años'
                        ? animal.edad >= 1 && animal.edad <= 3
                        : animal.edad > 3
            ));

        const coincideSexo =
            sexoSeleccionado === 'Todos' ||
            (animal && animal.sexo === sexoSeleccionado);

        return (
            coincideBusqueda &&
            coincideEspecie &&
            coincideEdad &&
            coincideSexo
        );
    });

    return (
        <SafeAreaView style={{ flex: 1 }}>
            <FlatList
                data={posteosFiltrados}
                keyExtractor={(item) => item.id.toString()}
                ListHeaderComponent={
                    <View style={{ padding: 16 }}>
                        <TextInput
                            placeholder="Buscar por título, nombre, especie o raza..."
                            value={busqueda}
                            onChangeText={setBusqueda}
                            style={{
                                backgroundColor: '#FFFCF8',
                                padding: 12,
                                borderRadius: 10,
                                marginBottom: 15,
                            }}
                        />

                        <Text>Especie</Text>
                        <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
                            {['Todas', 'Perro', 'Gato'].map((opcion) => (
                                <Pressable
                                    key={opcion}
                                    onPress={() => setEspecieSeleccionada(opcion)}
                                    style={{ padding: 10 }}
                                >
                                    <Text
                                        style={{
                                            color: especieSeleccionada === opcion
                                                ? '#795548'
                                                : '#8A776B',
                                            fontWeight: especieSeleccionada === opcion
                                                ? 'bold'
                                                : 'normal',
                                        }}
                                    >
                                        {opcion}
                                    </Text>
                                </Pressable>
                            ))}
                        </View>

                        <Text>Edad</Text>
                        <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
                            {[
                                'Todas',
                                'Menor de 1 año',
                                '1 a 3 años',
                                'Mayor de 3 años',
                            ].map((opcion) => (
                                <Pressable
                                    key={opcion}
                                    onPress={() => setEdadSeleccionada(opcion)}
                                    style={{ padding: 10 }}
                                >
                                    <Text
                                        style={{
                                            color: edadSeleccionada === opcion
                                                ? '#795548'
                                                : '#8A776B',
                                            fontWeight: edadSeleccionada === opcion
                                                ? 'bold'
                                                : 'normal',
                                        }}
                                    >
                                        {opcion}
                                    </Text>
                                </Pressable>
                            ))}
                        </View>

                        <Text>Sexo</Text>
                        <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
                            {['Todos', 'Macho', 'Hembra'].map((opcion) => (
                                <Pressable
                                    key={opcion}
                                    onPress={() => setSexoSeleccionado(opcion)}
                                    style={{ padding: 10 }}
                                >
                                    <Text
                                        style={{
                                            color: sexoSeleccionado === opcion
                                                ? '#795548'
                                                : '#8A776B',
                                            fontWeight: sexoSeleccionado === opcion
                                                ? 'bold'
                                                : 'normal',
                                        }}
                                    >
                                        {opcion}
                                    </Text>
                                </Pressable>
                            ))}
                        </View>
                    </View>
                }
                renderItem={({ item }) => {
                    const animal = animales.find(
                        (a) => String(a.id) === String(item.idAnimal)
                    );

                    const refugio = refugios.get(String(item.idRefugio));

                    return (
                        <Posteo
                            posteo={item}
                            animal={animal}
                            refugio={refugio}
                        />
                    );
                }}
                ListEmptyComponent={
                    <Text style={{ textAlign: 'center', padding: 20 }}>
                        No se encontraron animales.
                    </Text>
                }
            />
        </SafeAreaView>
    );
};

export default ListadoPosteos;
import { useEffect, useState } from "react";
import { View, Text, FlatList, Pressable } from "react-native";
import { useRouter } from "expo-router";
import { collection, getDocs } from "firebase/firestore";
import { firestore } from "@/services/firebase";
import Button from "@/app/components/Button/button";

type Aluno = {
  idAluno: string;
  nome: string;
};



export default function ListaAluno() {
  const router = useRouter();
  const [alunos, setAlunos] = useState<Aluno[]>([]);

  async function buscarAlunos() {
    try {
      const documento = await getDocs(collection(firestore, "alunos"));

      const lista = documento.docs.map((doc) => ({
        idAluno: doc.id,
        nome: doc.data().nome,
      }));

      setAlunos(lista);
    } catch (error) {
      console.log("Erro ao buscar alunos:", error);
    }
  }

  useEffect(() => {
    buscarAlunos();
  }, []);

  return (
    <View style={{ flex: 1 }}>

      <Button title="Cadastrar" onPress={() => router.push("../CadastroAluno/cadastroAluno")} ></Button>

      <FlatList
        data={alunos}
        keyExtractor={(item) => item.idAluno}

        renderItem={({ item }) => ( 
          <Pressable
            onPress={() => router.push({
                      pathname: "../DetalheAluno/detalheAluno",
                      params: { idAluno: item.idAluno, nome: item.nome },
                    })}
            style={{
              padding: 14,
              borderBottomWidth: 1,
            }}
          >

            <Text>{item.nome}</Text>
          </Pressable>
            
        )}
       
      />

      
      
    </View>
  );
}
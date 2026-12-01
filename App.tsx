import { useState } from 'react';
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

type Categorie = 'Cours' | 'Transport' | 'Vie';

type Depense = {
  id: number;
  libelle: string;
  montant: number;
  categorie: Categorie;
  validee: boolean;
};

const CATEGORIES: Categorie[] = ['Cours', 'Transport', 'Vie'];
const BUDGET_MAX = 200;

const DEPENSES_INITIALES: Depense[] = [
  { id: 1, libelle: 'Cahier', montant: 35, categorie: 'Cours', validee: true },
  { id: 2, libelle: 'Transport', montant: 20, categorie: 'Transport', validee: false },
  { id: 3, libelle: 'Livre', montant: 120, categorie: 'Cours', validee: true },
  { id: 4, libelle: 'Café', montant: 15, categorie: 'Vie', validee: false },
];

function formatMad(n: number): string {
  return Number.isInteger(n) ? String(n) : n.toFixed(2).replace(/\.?0+$/, '');
}

export default function App() {
  const [depenses, setDepenses] = useState<Depense[]>(DEPENSES_INITIALES);
  const [libelle, setLibelle] = useState('');
  const [montantTexte, setMontantTexte] = useState('');
  const [categorie, setCategorie] = useState<Categorie>('Cours');
  const [erreur, setErreur] = useState('');
  const [idEdition, setIdEdition] = useState<number | null>(null);
  const [filtre, setFiltre] = useState<'Toutes' | 'En attente'>('Toutes');

  // Statistique générals 
  const total = depenses.reduce((acc, d) => acc + d.montant, 0);
  const montantValide = depenses
    .filter((d) => d.validee)
    .reduce((acc, d) => acc + d.montant, 0);
  const montantAttente = depenses
    .filter((d) => !d.validee)
    .reduce((acc, d) => acc + d.montant, 0);
  const reste = BUDGET_MAX - total;

  // Liste filtrée pour l'affichag
  const depensesVisibles =
    filtre === 'Toutes' ? depenses : depenses.filter((d) => !d.validee);

  function annulerEdition() {
    setIdEdition(null);
    setLibelle('');
    setMontantTexte('');
    setCategorie('Cours');
    setErreur('');
  }

  function validerEtEnregistrer() {
    const lib = libelle.trim();
    if (lib.length === 0) {
      setErreur('Saisissez un libellé valide.');
      return;
    }

    const normalise = montantTexte.trim().replace(',', '.');
    const regexMontant = /^\d+(\.\d{1,2})?$/;
    const valeur = Number(normalise);

    if (!regexMontant.test(normalise) || isNaN(valeur) || valeur <= 0) {
      setErreur('Montant invalide (> 0, ex: 12.5 ou 12,50, max 2 décimales).');
      return;
    }

    if (idEdition !== null) {
      setDepenses((avant) =>
        avant.map((d) =>
          d.id === idEdition
            ? { ...d, libelle: lib, montant: valeur, categorie }
            : d
        )
      );
      setIdEdition(null);
    } else {
      setDepenses((avant) => {
        const id = avant.reduce((max, d) => Math.max(max, d.id), 0) + 1;
        return [
          ...avant,
          { id, libelle: lib, montant: valeur, categorie, validee: false },
        ];
      });
    }

    setLibelle('');
    setMontantTexte('');
    setCategorie('Cours');
    setErreur('');
  }

  function basculerValidation(id: number) {
    setDepenses((avant) =>
      avant.map((d) => (d.id === id ? { ...d, validee: !d.validee } : d))
    );
  }

  function lancerEdition(d: Depense) {
    setIdEdition(d.id);
    setLibelle(d.libelle);
    setMontantTexte(String(d.montant));
    setCategorie(d.categorie);
    setErreur('');
  }

  function supprimerDepense(id: number) {
    setDepenses((avant) => avant.filter((d) => d.id !== id));
    if (idEdition === id) {
      annulerEdition();
    }
  }

  return (
    <View style={styles.page}>
      <FlatList
        data={depensesVisibles}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.contenu}
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={
          <View>
            <Text style={styles.titre}>CampusBudget</Text>
            <Text style={styles.sousTitre}>Mes dépenses étudiantes</Text>

            {/* Zone Statistiques */}
            <View style={styles.boxStats}>
              <Text style={styles.statPrincipal}>
                Total : {formatMad(total)} MAD ({depenses.length} dépenses)
              </Text>
              <Text style={reste >= 0 ? styles.resteOk : styles.resteDepasse}>
                {reste >= 0
                  ? `Budget restant : ${formatMad(reste)} MAD`
                  : `Budget dépassé de ${formatMad(Math.abs(reste))} MAD`}
              </Text>
              <Text style={styles.statDetail}>
                Validées : {formatMad(montantValide)} MAD | En attente :{' '}
                {formatMad(montantAttente)} MAD
              </Text>
            </View>

            {/* Formulaire */}
            <TextInput
              placeholder="Libellé (ex: Photocopies)"
              value={libelle}
              onChangeText={setLibelle}
              style={styles.champ}
            />
            <TextInput
              placeholder="Montant en MAD (ex: 12,5)"
              value={montantTexte}
              onChangeText={setMontantTexte}
              keyboardType="decimal-pad"
              style={styles.champ}
            />

            {/* Sélection Catégorie */}
            <View style={styles.rowCategories}>
              {CATEGORIES.map((cat) => (
                <Pressable
                  key={cat}
                  onPress={() => setCategorie(cat)}
                  style={[
                    styles.chipCat,
                    categorie === cat && styles.chipCatActif,
                  ]}
                >
                  <Text
                    style={[
                      styles.texteCat,
                      categorie === cat && styles.texteCatActif,
                    ]}
                  >
                    {cat}
                  </Text>
                </Pressable>
              ))}
            </View>

            {/* Boutons Ajouter / Enregistrer + Annuler */}
            <View style={styles.rowSubmit}>
              <Pressable
                onPress={validerEtEnregistrer}
                style={[styles.boutonPrincipal, { flex: 1 }]}
              >
                <Text style={styles.texteBoutonPrincipal}>
                  {idEdition !== null ? 'Enregistrer' : 'Ajouter'}
                </Text>
              </Pressable>

              {idEdition !== null && (
                <Pressable onPress={annulerEdition} style={styles.boutonAnnuler}>
                  <Text style={styles.texteAnnuler}>Annuler</Text>
                </Pressable>
              )}
            </View>

            {erreur.length > 0 && <Text style={styles.erreur}>{erreur}</Text>}

            {/* Boutons de Filtre */}
            <View style={styles.rowFiltres}>
              {(['Toutes', 'En attente'] as const).map((f) => (
                <Pressable
                  key={f}
                  onPress={() => setFiltre(f)}
                  style={[
                    styles.boutonFiltre,
                    filtre === f && styles.boutonFiltreActif,
                  ]}
                >
                  <Text
                    style={[
                      styles.texteFiltre,
                      filtre === f && styles.texteFiltreActif,
                    ]}
                  >
                    {f}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>
        }
        renderItem={({ item }) => (
          <View
            style={[
              styles.carte,
              idEdition === item.id && styles.carteEnEdition,
            ]}
          >
            <View style={styles.carteHeader}>
              <Text style={styles.titreCarte}>
                {item.libelle} : {formatMad(item.montant)} MAD
              </Text>
              <Text style={styles.badgeCat}>{item.categorie}</Text>
            </View>

            <Text style={item.validee ? styles.statutValide : styles.statutAttente}>
              {item.validee ? 'Validée' : 'En attente'}
            </Text>

            <View style={styles.actions}>
              <Pressable
                onPress={() => basculerValidation(item.id)}
                style={styles.boutonAction}
              >
                <Text style={styles.texteAction}>
                  {item.validee ? 'Remettre en attente' : 'Valider'}
                </Text>
              </Pressable>

              <Pressable
                onPress={() => lancerEdition(item)}
                style={styles.boutonAction}
              >
                <Text style={styles.texteAction}>Modifier</Text>
              </Pressable>

              <Pressable
                onPress={() => supprimerDepense(item.id)}
                style={[styles.boutonAction, styles.boutonSuppr]}
              >
                <Text style={styles.texteSuppr}>Supprimer</Text>
              </Pressable>
            </View>
          </View>
        )}
        ListEmptyComponent={
          <Text style={styles.vide}>Aucune dépense à afficher.</Text>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#F2F7FD', paddingTop: 45 },
  contenu: { paddingHorizontal: 16, paddingBottom: 32 },
  titre: { fontSize: 26, fontWeight: '700', color: '#00235C' },
  sousTitre: { fontSize: 14, color: '#566278', marginBottom: 12 },
  boxStats: {
    backgroundColor: '#E7F0FF',
    borderRadius: 10,
    padding: 12,
    marginBottom: 12,
  },
  statPrincipal: { fontSize: 16, fontWeight: '700', color: '#00235C' },
  resteOk: { fontSize: 14, fontWeight: '600', color: '#167049', marginTop: 2 },
  resteDepasse: {
    fontSize: 14,
    fontWeight: '700',
    color: '#B42318',
    marginTop: 2,
  },
  statDetail: { fontSize: 13, color: '#344054', marginTop: 4 },
  champ: {
    borderWidth: 1,
    borderColor: '#B8CEE8',
    borderRadius: 9,
    backgroundColor: 'white',
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
    color: '#00235C',
    marginBottom: 8,
  },
  rowCategories: { flexDirection: 'row', gap: 8, marginBottom: 10 },
  chipCat: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#B8CEE8',
    backgroundColor: 'white',
    alignItems: 'center',
  },
  chipCatActif: { backgroundColor: '#003796', borderColor: '#003796' },
  texteCat: { color: '#00235C', fontWeight: '600', fontSize: 13 },
  texteCatActif: { color: 'white' },
  rowSubmit: { flexDirection: 'row', gap: 8 },
  boutonPrincipal: {
    backgroundColor: '#003796',
    borderRadius: 9,
    paddingVertical: 12,
    alignItems: 'center',
  },
  texteBoutonPrincipal: { color: 'white', fontSize: 16, fontWeight: '700' },
  boutonAnnuler: {
    backgroundColor: '#E4E7EC',
    borderRadius: 9,
    paddingHorizontal: 14,
    justifyContent: 'center',
  },
  texteAnnuler: { color: '#344054', fontWeight: '600' },
  erreur: { color: '#B42318', marginTop: 6, fontSize: 13, fontWeight: '500' },
  rowFiltres: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 14,
    marginBottom: 10,
  },
  boutonFiltre: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: '#DAE6F5',
    alignItems: 'center',
  },
  boutonFiltreActif: { backgroundColor: '#00235C', borderColor: '#00235C' },
  texteFiltre: { color: '#00235C', fontWeight: '600' },
  texteFiltreActif: { color: 'white' },
  carte: {
    backgroundColor: 'white',
    borderRadius: 11,
    padding: 13,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#DAE6F5',
  },
  carteEnEdition: { borderColor: '#003796', borderWidth: 2 },
  carteHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  titreCarte: { fontSize: 16, color: '#00235C', fontWeight: '700' },
  badgeCat: {
    fontSize: 12,
    backgroundColor: '#F2F4F7',
    color: '#344054',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  statutValide: { color: '#167049', fontSize: 13, marginVertical: 4 },
  statutAttente: { color: '#995B19', fontSize: 13, marginVertical: 4 },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 4 },
  boutonAction: {
    backgroundColor: '#E7F0FF',
    borderRadius: 7,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  texteAction: { color: '#003796', fontWeight: '600', fontSize: 13 },
  boutonSuppr: { backgroundColor: '#FEE4E2' },
  texteSuppr: { color: '#B42318', fontWeight: '600', fontSize: 13 },
  vide: { textAlign: 'center', color: '#566278', marginTop: 25 },
});
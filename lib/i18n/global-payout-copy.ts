import type { Locale } from './translations';

/**
 * Copy for payouts outside Europe. Kept together because every sentence here
 * only applies while that feature is switched on.
 *
 * {country} {currency} {fee} {gross} {net} are filled in by GlobalPayoutForm.
 */
const fr = {
  title: 'Où t’envoyer ton argent',
  sub: 'Écris ton nom exactement comme sur ton relevé bancaire.',
  firstName: 'Prénom',
  lastName: 'Nom',
  address: 'Adresse',
  line1: 'Rue et numéro',
  city: 'Ville',
  postalCode: 'Code postal',
  state: 'État / région',
  feeTitle: '{fee} de frais bancaires par paiement',
  feeBody:
    'Envoyer de l’argent vers un compte bancaire dans ce pays ({country}) est payant. Ces frais de virement sont déduits de chaque paiement que tu reçois.',
  feeExample:
    'Par exemple, pour un trajet à {gross}, tu reçois l’équivalent de {net} dans la monnaie de ton compte ({currency}), au taux du jour.',
  delay: 'Le virement prend en général 1 à 7 jours ouvrés.',
  rib: 'RIB ou IBAN',
  swift: 'Code SWIFT / BIC de ta banque',
  accountType: 'Type de compte',
  checking: 'Compte courant',
  savings: 'Compte épargne',
  checkTwice: 'Vérifie bien : un virement envoyé sur un mauvais compte peut être perdu.',
  phone: 'Téléphone (facultatif)',
  save: 'Enregistrer',
  privacy: 'Ton numéro de compte est transmis à Stripe. Jibly ne le conserve pas.',
  refusedNotice:
    'Ta banque a refusé ton dernier virement. Vérifie tes coordonnées : ton argent est en sécurité et repartira automatiquement.',
  reminder:
    'Le versement se fait sur un compte bancaire en Europe ou dans l’un des pays que nous couvrons, dont le Maroc, la Tunisie et le Sénégal. Hors d’Europe, des frais bancaires sont déduits.',
  notice:
    'Pour recevoir votre compensation en tant que voyageur, il vous faut un compte bancaire en Europe ou dans l’un des pays que nous couvrons, dont le Maroc, la Tunisie et le Sénégal.',
  errors: {
    generic: 'Une erreur est survenue. Réessaie dans un instant.',
    invalid_rib: 'Ce RIB ou cet IBAN n’est pas valide. Vérifie chaque chiffre.',
    invalid_bank: 'Une des coordonnées bancaires n’est pas valide. Vérifie-les.',
    invalid_details: 'Il manque une information. Vérifie le formulaire.',
    bank_refused: 'Ces coordonnées bancaires ont été refusées. Vérifie ton nom et ton numéro de compte.',
    bank_not_local: 'Nous ne pouvons pas encore envoyer d’argent vers cette banque. Essaie avec un autre compte.',
    bank_already_used: 'Ce compte bancaire est déjà utilisé par quelqu’un d’autre sur Jibly.',
    country_locked: 'Tu as déjà un compte bancaire européen actif pour tes paiements.',
    identity_required: 'Vérifie d’abord ton identité.',
  },
};

type Copy = typeof fr;

const en: Copy = {
  title: 'Where to send your money',
  sub: 'Write your name exactly as it appears on your bank statement.',
  firstName: 'First name',
  lastName: 'Last name',
  address: 'Address',
  line1: 'Street address',
  city: 'City',
  postalCode: 'Postcode',
  state: 'State / region',
  feeTitle: '{fee} bank fee per payment',
  feeBody:
    'Sending money to a bank account in this country ({country}) costs money. This transfer fee is deducted from each payment you receive.',
  feeExample:
    'For example, for a {gross} trip you receive the equivalent of {net} in your account’s currency ({currency}), at the day’s rate.',
  delay: 'The transfer usually takes 1 to 7 working days.',
  rib: 'RIB or IBAN',
  swift: 'Your bank’s SWIFT / BIC code',
  accountType: 'Account type',
  checking: 'Current account',
  savings: 'Savings account',
  checkTwice: 'Check it carefully: money sent to a wrong account may be lost.',
  phone: 'Phone (optional)',
  save: 'Save',
  privacy: 'Your account number is passed on to Stripe. Jibly does not keep it.',
  refusedNotice:
    'Your bank refused your last transfer. Check your details: your money is safe and will be sent again automatically.',
  reminder:
    'Payment goes to a bank account in Europe or in one of the countries we cover, including Morocco, Tunisia and Senegal. Outside Europe, a bank fee is deducted.',
  notice:
    'To receive your compensation as a traveller, you need a bank account in Europe or in one of the countries we cover, including Morocco, Tunisia and Senegal.',
  errors: {
    generic: 'Something went wrong. Please try again in a moment.',
    invalid_rib: 'This RIB or IBAN isn’t valid. Check every digit.',
    invalid_bank: 'One of the bank details isn’t valid. Please check them.',
    invalid_details: 'Something is missing. Please check the form.',
    bank_refused: 'These bank details were refused. Check your name and account number.',
    bank_not_local: 'We can’t send money to this bank yet. Try another account.',
    bank_already_used: 'This bank account is already used by someone else on Jibly.',
    country_locked: 'You already have an active European bank account for your payments.',
    identity_required: 'Verify your identity first.',
  },
};

const es: Copy = {
  title: 'Dónde enviarte tu dinero',
  sub: 'Escribe tu nombre exactamente como aparece en tu extracto bancario.',
  firstName: 'Nombre',
  lastName: 'Apellidos',
  address: 'Dirección',
  line1: 'Calle y número',
  city: 'Ciudad',
  postalCode: 'Código postal',
  state: 'Estado / región',
  feeTitle: '{fee} de gastos bancarios por pago',
  feeBody:
    'Enviar dinero a una cuenta bancaria en este país ({country}) tiene un coste. Estos gastos de transferencia se descuentan de cada pago que recibes.',
  feeExample:
    'Por ejemplo, por un viaje de {gross} recibes el equivalente a {net} en la moneda de tu cuenta ({currency}), al cambio del día.',
  delay: 'La transferencia suele tardar de 1 a 7 días laborables.',
  rib: 'RIB o IBAN',
  swift: 'Código SWIFT / BIC de tu banco',
  accountType: 'Tipo de cuenta',
  checking: 'Cuenta corriente',
  savings: 'Cuenta de ahorro',
  checkTwice: 'Revísalo bien: el dinero enviado a una cuenta equivocada puede perderse.',
  phone: 'Teléfono (opcional)',
  save: 'Guardar',
  privacy: 'Tu número de cuenta se transmite a Stripe. Jibly no lo conserva.',
  refusedNotice:
    'Tu banco ha rechazado tu última transferencia. Revisa tus datos: tu dinero está a salvo y se volverá a enviar automáticamente.',
  reminder:
    'El pago se hace en una cuenta bancaria en Europa o en uno de los países que cubrimos, como Marruecos, Túnez y Senegal. Fuera de Europa se descuentan gastos bancarios.',
  notice:
    'Para recibir tu compensación como viajero o viajera, necesitas una cuenta bancaria en Europa o en uno de los países que cubrimos, como Marruecos, Túnez y Senegal.',
  errors: {
    generic: 'Se ha producido un error. Inténtalo de nuevo en un momento.',
    invalid_rib: 'Este RIB o IBAN no es válido. Revisa cada cifra.',
    invalid_bank: 'Uno de los datos bancarios no es válido. Revísalos.',
    invalid_details: 'Falta información. Revisa el formulario.',
    bank_refused: 'Estos datos bancarios han sido rechazados. Revisa tu nombre y tu número de cuenta.',
    bank_not_local: 'Todavía no podemos enviar dinero a este banco. Prueba con otra cuenta.',
    bank_already_used: 'Otra persona ya usa esta cuenta bancaria en Jibly.',
    country_locked: 'Ya tienes una cuenta bancaria europea activa para tus pagos.',
    identity_required: 'Verifica primero tu identidad.',
  },
};

const de: Copy = {
  title: 'Wohin wir dein Geld senden',
  sub: 'Schreib deinen Namen genau so, wie er auf deinem Kontoauszug steht.',
  firstName: 'Vorname',
  lastName: 'Nachname',
  address: 'Adresse',
  line1: 'Straße und Hausnummer',
  city: 'Stadt',
  postalCode: 'Postleitzahl',
  state: 'Bundesstaat / Region',
  feeTitle: '{fee} Bankgebühr pro Zahlung',
  feeBody:
    'Geld auf ein Bankkonto in diesem Land ({country}) zu senden, kostet etwas. Diese Überweisungsgebühr wird von jeder Zahlung abgezogen, die du erhältst.',
  feeExample:
    'Beispiel: Für eine Reise zu {gross} erhältst du den Gegenwert von {net} in der Währung deines Kontos ({currency}), zum Tageskurs.',
  delay: 'Die Überweisung dauert in der Regel 1 bis 7 Werktage.',
  rib: 'RIB oder IBAN',
  swift: 'SWIFT-/BIC-Code deiner Bank',
  accountType: 'Kontoart',
  checking: 'Girokonto',
  savings: 'Sparkonto',
  checkTwice: 'Prüf das genau: Geld, das auf ein falsches Konto geht, kann verloren sein.',
  phone: 'Telefon (optional)',
  save: 'Speichern',
  privacy: 'Deine Kontonummer wird an Stripe weitergegeben. Jibly speichert sie nicht.',
  refusedNotice:
    'Deine Bank hat deine letzte Überweisung abgelehnt. Prüf deine Angaben: Dein Geld ist sicher und wird automatisch erneut gesendet.',
  reminder:
    'Die Auszahlung geht auf ein Bankkonto in Europa oder in einem der Länder, die wir abdecken, darunter Marokko, Tunesien und Senegal. Außerhalb Europas wird eine Bankgebühr abgezogen.',
  notice:
    'Um deine Vergütung für eine Reise zu erhalten, brauchst du ein Bankkonto in Europa oder in einem der Länder, die wir abdecken, darunter Marokko, Tunesien und Senegal.',
  errors: {
    generic: 'Etwas ist schiefgelaufen. Versuch es gleich noch einmal.',
    invalid_rib: 'Diese RIB oder IBAN ist ungültig. Prüf jede Ziffer.',
    invalid_bank: 'Eine der Bankangaben ist ungültig. Bitte prüf sie.',
    invalid_details: 'Es fehlt eine Angabe. Bitte prüf das Formular.',
    bank_refused: 'Diese Bankdaten wurden abgelehnt. Prüf deinen Namen und deine Kontonummer.',
    bank_not_local: 'Wir können noch kein Geld an diese Bank senden. Versuch es mit einem anderen Konto.',
    bank_already_used: 'Dieses Bankkonto wird auf Jibly bereits von jemand anderem verwendet.',
    country_locked: 'Du hast bereits ein aktives europäisches Bankkonto für deine Zahlungen.',
    identity_required: 'Bestätige zuerst deine Identität.',
  },
};

const nl: Copy = {
  title: 'Waar we je geld naartoe sturen',
  sub: 'Schrijf je naam precies zoals die op je bankafschrift staat.',
  firstName: 'Voornaam',
  lastName: 'Achternaam',
  address: 'Adres',
  line1: 'Straat en huisnummer',
  city: 'Plaats',
  postalCode: 'Postcode',
  state: 'Staat / regio',
  feeTitle: '{fee} bankkosten per betaling',
  feeBody:
    'Geld sturen naar een bankrekening in dit land ({country}) kost geld. Deze overboekingskosten worden afgetrokken van elke betaling die je ontvangt.',
  feeExample:
    'Voor een reis van {gross} ontvang je bijvoorbeeld de tegenwaarde van {net} in de valuta van je rekening ({currency}), tegen de dagkoers.',
  delay: 'De overboeking duurt meestal 1 tot 7 werkdagen.',
  rib: 'RIB of IBAN',
  swift: 'SWIFT-/BIC-code van je bank',
  accountType: 'Soort rekening',
  checking: 'Betaalrekening',
  savings: 'Spaarrekening',
  checkTwice: 'Controleer goed: geld dat naar een verkeerde rekening gaat, kan verloren zijn.',
  phone: 'Telefoon (optioneel)',
  save: 'Opslaan',
  privacy: 'Je rekeningnummer wordt doorgegeven aan Stripe. Jibly bewaart het niet.',
  refusedNotice:
    'Je bank heeft je laatste overboeking geweigerd. Controleer je gegevens: je geld is veilig en wordt automatisch opnieuw verstuurd.',
  reminder:
    'De uitbetaling gaat naar een bankrekening in Europa of in een van de landen die we dekken, waaronder Marokko, Tunesië en Senegal. Buiten Europa worden bankkosten afgetrokken.',
  notice:
    'Om als reiziger je vergoeding te ontvangen, heb je een bankrekening nodig in Europa of in een van de landen die we dekken, waaronder Marokko, Tunesië en Senegal.',
  errors: {
    generic: 'Er is iets misgegaan. Probeer het zo opnieuw.',
    invalid_rib: 'Deze RIB of IBAN is niet geldig. Controleer elk cijfer.',
    invalid_bank: 'Een van de bankgegevens is niet geldig. Controleer ze.',
    invalid_details: 'Er ontbreekt iets. Controleer het formulier.',
    bank_refused: 'Deze bankgegevens zijn geweigerd. Controleer je naam en rekeningnummer.',
    bank_not_local: 'We kunnen nog geen geld naar deze bank sturen. Probeer een andere rekening.',
    bank_already_used: 'Deze bankrekening wordt al door iemand anders op Jibly gebruikt.',
    country_locked: 'Je hebt al een actieve Europese bankrekening voor je betalingen.',
    identity_required: 'Verifieer eerst je identiteit.',
  },
};

const it: Copy = {
  title: 'Dove inviarti i tuoi soldi',
  sub: 'Scrivi il tuo nome esattamente come appare sul tuo estratto conto.',
  firstName: 'Nome',
  lastName: 'Cognome',
  address: 'Indirizzo',
  line1: 'Via e numero civico',
  city: 'Città',
  postalCode: 'CAP',
  state: 'Stato / regione',
  feeTitle: '{fee} di spese bancarie per pagamento',
  feeBody:
    'Inviare denaro su un conto bancario in questo paese ({country}) ha un costo. Queste spese di bonifico vengono detratte da ogni pagamento che ricevi.',
  feeExample:
    'Per esempio, per un viaggio da {gross} ricevi l’equivalente di {net} nella valuta del tuo conto ({currency}), al cambio del giorno.',
  delay: 'Il bonifico richiede di solito da 1 a 7 giorni lavorativi.',
  rib: 'RIB o IBAN',
  swift: 'Codice SWIFT / BIC della tua banca',
  accountType: 'Tipo di conto',
  checking: 'Conto corrente',
  savings: 'Conto di risparmio',
  checkTwice: 'Controlla bene: il denaro inviato a un conto sbagliato può andare perso.',
  phone: 'Telefono (facoltativo)',
  save: 'Salva',
  privacy: 'Il tuo numero di conto viene trasmesso a Stripe. Jibly non lo conserva.',
  refusedNotice:
    'La tua banca ha rifiutato il tuo ultimo bonifico. Controlla i tuoi dati: i tuoi soldi sono al sicuro e verranno inviati di nuovo automaticamente.',
  reminder:
    'Il pagamento arriva su un conto bancario in Europa o in uno dei paesi che copriamo, tra cui Marocco, Tunisia e Senegal. Fuori dall’Europa vengono detratte spese bancarie.',
  notice:
    'Per ricevere il tuo compenso come chi viaggia, ti serve un conto bancario in Europa o in uno dei paesi che copriamo, tra cui Marocco, Tunisia e Senegal.',
  errors: {
    generic: 'Si è verificato un errore. Riprova tra un attimo.',
    invalid_rib: 'Questo RIB o IBAN non è valido. Controlla ogni cifra.',
    invalid_bank: 'Uno dei dati bancari non è valido. Controllali.',
    invalid_details: 'Manca un’informazione. Controlla il modulo.',
    bank_refused: 'Questi dati bancari sono stati rifiutati. Controlla il nome e il numero di conto.',
    bank_not_local: 'Non possiamo ancora inviare denaro a questa banca. Prova con un altro conto.',
    bank_already_used: 'Questo conto bancario è già usato da un’altra persona su Jibly.',
    country_locked: 'Hai già un conto bancario europeo attivo per i tuoi pagamenti.',
    identity_required: 'Verifica prima la tua identità.',
  },
};

const pt: Copy = {
  title: 'Para onde enviar o teu dinheiro',
  sub: 'Escreve o teu nome exatamente como aparece no teu extrato bancário.',
  firstName: 'Nome próprio',
  lastName: 'Apelido',
  address: 'Morada',
  line1: 'Rua e número',
  city: 'Localidade',
  postalCode: 'Código postal',
  state: 'Estado / região',
  feeTitle: '{fee} de custos bancários por pagamento',
  feeBody:
    'Enviar dinheiro para uma conta bancária neste país ({country}) tem um custo. Estes custos de transferência são descontados de cada pagamento que recebes.',
  feeExample:
    'Por exemplo, numa viagem de {gross} recebes o equivalente a {net} na moeda da tua conta ({currency}), ao câmbio do dia.',
  delay: 'A transferência demora normalmente 1 a 7 dias úteis.',
  rib: 'RIB ou IBAN',
  swift: 'Código SWIFT / BIC do teu banco',
  accountType: 'Tipo de conta',
  checking: 'Conta à ordem',
  savings: 'Conta poupança',
  checkTwice: 'Confirma bem: o dinheiro enviado para uma conta errada pode perder-se.',
  phone: 'Telefone (opcional)',
  save: 'Guardar',
  privacy: 'O teu número de conta é transmitido ao Stripe. A Jibly não o guarda.',
  refusedNotice:
    'O teu banco recusou a tua última transferência. Confirma os teus dados: o teu dinheiro está seguro e será enviado de novo automaticamente.',
  reminder:
    'O pagamento é feito para uma conta bancária na Europa ou num dos países que cobrimos, incluindo Marrocos, Tunísia e Senegal. Fora da Europa são descontados custos bancários.',
  notice:
    'Para receberes a tua compensação por uma viagem, precisas de uma conta bancária na Europa ou num dos países que cobrimos, incluindo Marrocos, Tunísia e Senegal.',
  errors: {
    generic: 'Ocorreu um erro. Tenta novamente dentro de momentos.',
    invalid_rib: 'Este RIB ou IBAN não é válido. Confirma cada algarismo.',
    invalid_bank: 'Um dos dados bancários não é válido. Confirma-os.',
    invalid_details: 'Falta uma informação. Confirma o formulário.',
    bank_refused: 'Estes dados bancários foram recusados. Confirma o teu nome e número de conta.',
    bank_not_local: 'Ainda não conseguimos enviar dinheiro para este banco. Tenta com outra conta.',
    bank_already_used: 'Esta conta bancária já é usada por outra pessoa na Jibly.',
    country_locked: 'Já tens uma conta bancária europeia ativa para os teus pagamentos.',
    identity_required: 'Verifica primeiro a tua identidade.',
  },
};

const ar: Copy = {
  title: 'أين نرسل أموالك',
  sub: 'اكتب اسمك تمامًا كما يظهر في كشف حسابك البنكي.',
  firstName: 'الاسم الشخصي',
  lastName: 'الاسم العائلي',
  address: 'العنوان',
  line1: 'الشارع والرقم',
  city: 'المدينة',
  postalCode: 'الرمز البريدي',
  state: 'الولاية / الجهة',
  feeTitle: '{fee} رسوم بنكية عن كل دفعة',
  feeBody:
    'إرسال الأموال إلى حساب بنكي في هذا البلد ({country}) له تكلفة. تُخصم رسوم التحويل هذه من كل دفعة تتلقاها.',
  feeExample:
    'مثلًا، مقابل رحلة بقيمة {gross} تتلقى ما يعادل {net} بعملة حسابك ({currency}) حسب سعر صرف اليوم.',
  delay: 'يستغرق التحويل عادةً من يوم إلى 7 أيام عمل.',
  rib: 'رقم RIB أو IBAN',
  swift: 'رمز SWIFT / BIC الخاص ببنكك',
  accountType: 'نوع الحساب',
  checking: 'حساب جارٍ',
  savings: 'حساب توفير',
  checkTwice: 'تحقّق جيدًا: قد تضيع الأموال المرسلة إلى حساب خاطئ.',
  phone: 'الهاتف (اختياري)',
  save: 'حفظ',
  privacy: 'يُرسل رقم حسابك إلى Stripe. لا يحتفظ به Jibly.',
  refusedNotice:
    'رفض بنكك آخر تحويل. تحقّق من معلوماتك: أموالك في أمان وسيُعاد إرسالها تلقائيًا.',
  reminder:
    'يتم الدفع إلى حساب بنكي في أوروبا أو في أحد البلدان التي نغطيها، ومنها المغرب وتونس والسنغال. خارج أوروبا تُخصم رسوم بنكية.',
  notice:
    'لتلقي تعويضك عن الرحلة، تحتاج إلى حساب بنكي في أوروبا أو في أحد البلدان التي نغطيها، ومنها المغرب وتونس والسنغال.',
  errors: {
    generic: 'حدث خطأ. حاول مرة أخرى بعد لحظات.',
    invalid_rib: 'رقم RIB أو IBAN هذا غير صالح. تحقّق من كل رقم.',
    invalid_bank: 'إحدى المعلومات البنكية غير صالحة. تحقّق منها.',
    invalid_details: 'هناك معلومة ناقصة. تحقّق من الاستمارة.',
    bank_refused: 'رُفضت هذه المعلومات البنكية. تحقّق من اسمك ورقم حسابك.',
    bank_not_local: 'لا يمكننا بعد إرسال الأموال إلى هذا البنك. جرّب حسابًا آخر.',
    bank_already_used: 'هذا الحساب البنكي مستخدم بالفعل من طرف شخص آخر على Jibly.',
    country_locked: 'لديك بالفعل حساب بنكي أوروبي مفعّل لمدفوعاتك.',
    identity_required: 'تحقّق من هويتك أولًا.',
  },
};

export const GLOBAL_PAYOUT_COPY: Record<Locale, Copy> = { fr, en, es, de, nl, it, pt, ar };

// Edition-specific practice. Earlier tutor work stays under the original workbook.
export const b1Day17PublicOffice = {
  title: "Behörden und Formulare",
  chapter: "5.17",
  edition: "public-office-v1",
  workbookUrl: "/campus/course/lesson/B1/17?view=workbook",
  legacyUrl: "/campus/course/lesson/B1/17?view=workbook&edition=legacy",
  vocabulary: [
    {expression:"der Wohnsitz",meaning:"place of residence",example:"Ich möchte meinen neuen Wohnsitz anmelden."},
    {expression:"die Wohnungsgeberbestätigung",meaning:"confirmation from the housing provider",example:"Bitte bringen Sie die Wohnungsgeberbestätigung mit."},
    {expression:"einen Termin vereinbaren",meaning:"to arrange an appointment",example:"Könnten Sie mir einen Termin am Dienstag anbieten?"},
    {expression:"die Unterlagen einreichen",meaning:"to submit the documents",example:"Die Unterlagen können Sie online einreichen."},
    {expression:"das Pflichtfeld",meaning:"required field",example:"Die Hausnummer ist ein Pflichtfeld."},
    {expression:"die Sachbearbeitung",meaning:"case administration",example:"Die Sachbearbeitung prüft Ihren Antrag."},
  ],
  grammar: {
    focus: "wegen und trotz mit Genitiv; höfliche Fragen mit könnten und ob",
    examples: [
      "Wegen des Umbaus bleibt das Bürgerbüro geschlossen. → Grund; der Umbau → des Umbaus.",
      "Trotz der Schließung ist das Portal erreichbar. → Gegensatz; die Schließung → der Schließung.",
      "Könnten Sie mir sagen, ob ich eine Kopie brauche? → Das Verb steht nach ob am Satzende.",
    ],
    questions: [
      {id:"g1",stem:"Wegen ___ bleibt das Büro geschlossen.",options:["dem Umbau","des Umbaus","der Umbau"],correctIndex:1},
      {id:"g2",stem:"Trotz ___ ist das Portal geöffnet.",options:["die Schließung","den Schließung","der Schließung"],correctIndex:2},
      {id:"g3",stem:"Welche höfliche Frage ist richtig?",options:["Könnten Sie mir sagen, ob ich eine Kopie brauche?","Könnten Sie mir sagen, ob brauche ich eine Kopie?","Könnten Sie mir sagen, ich ob eine Kopie brauche?"],correctIndex:0},
    ],
  },
  speaking: {
    type:"Rollenspiel",
    prompt:"Eine Person ist umgezogen und möchte ihren Wohnsitz anmelden. Die andere Person arbeitet im Bürgerbüro. Fragen Sie nach dem Termin, den erforderlichen Unterlagen und der Möglichkeit, Kopien einzureichen. Antworten Sie höflich, bieten Sie zwei Termine an und bestätigen Sie am Ende die Vereinbarung. Tauschen Sie die Rollen.",
  },
  writing: {
    type:"Goethe B1 Schreiben · Aufgabe 3",
    prompt:"Sie sind vor Kurzem umgezogen. Schreiben Sie etwa 40 Wörter an das Bürgerbüro. Erklären Sie den Grund Ihrer Nachricht, bitten Sie um einen Termin und fragen Sie nach den nötigen Unterlagen. Verwenden Sie eine formelle Anrede und einen Gruß.",
    checklist:["Grund genannt","Um einen Termin gebeten","Nach Unterlagen gefragt","Höfliche Anrede und Gruß verwendet"],
    model:"Sehr geehrte Damen und Herren, ich bin vor Kurzem umgezogen und möchte meinen neuen Wohnsitz anmelden. Könnten Sie mir bitte einen Termin in der nächsten Woche anbieten? Teilen Sie mir bitte mit, welche Unterlagen ich mitbringen muss. Mit freundlichen Grüßen, Samira Özdemir",
  },
  reading: {
    title:"Hinweis des Bürgerbüros · Übungstext",
    paragraphs:[
      "Wegen eines Umbaus bleibt das Bürgerbüro am Freitag geschlossen. Trotz der Schließung können Anträge über das Serviceportal eingereicht werden. Eine persönliche Beratung ist erst ab Montag wieder möglich.",
      "Für die Anmeldung benötigen Sie einen Ausweis und eine Wohnungsgeberbestätigung. Tragen Sie im Formular Ihren Namen, das Einzugsdatum und Ihre neue Adresse ein. Falls Angaben fehlen, erhalten Sie eine Nachricht im Serviceportal.",
    ],
    questions:[
      {id:"r1",stem:"Warum öffnet das Büro am Freitag nicht?",options:["Wegen einer Schulung.","Wegen eines Umbaus.","Wegen eines Feiertags."],correctIndex:1},
      {id:"r2",stem:"Was können Sie am Freitag tun?",options:["Sich vor Ort beraten lassen.","Ohne Termin vorbeikommen.","Den Antrag online einreichen."],correctIndex:2},
      {id:"r3",stem:"Was passiert, wenn Angaben fehlen?",options:["Sie bekommen eine Nachricht im Portal.","Sie müssen einen neuen Ausweis beantragen.","Sie erhalten sofort einen Termin."],correctIndex:0},
    ],
  },
  form: {
    scenario:"Samira Özdemir ist am 12. Mai 2026 in die Lindenstraße 14, 2. OG, gezogen. Füllen Sie das Übungsformular mit ihren Angaben aus.",
    fields:[["Familienname","Özdemir"],["Vorname","Samira"],["Einzugsdatum","12.05.2026"],["Straße","Lindenstraße"],["Hausnummer","14"],["Etage","2. OG"]],
  },
  listening: {
    title:"Telefonansage des Bürgerbüros · synthetische Übungsaufnahme",
    audioUrl:"/audio/b1-day17-buergerbuero.mp3",
    transcript:"Guten Tag. Sie sind mit dem Bürgerbüro verbunden. Am kommenden Dienstag öffnet das Büro wegen einer Schulung erst um elf Uhr. Falls Sie schon einen Termin vor elf Uhr haben, rufen Sie uns bitte am Montag zwischen acht und zwölf Uhr an. Wir vereinbaren dann einen neuen Termin mit Ihnen. Für die Anmeldung Ihrer Wohnung bringen Sie bitte Ihren Ausweis und die Wohnungsgeberbestätigung mit. Das Anmeldeformular können Sie vor dem Termin online ausfüllen. Wer keine Möglichkeit dazu hat, bekommt das Formular am Empfang. Vielen Dank für Ihren Anruf.",
    questions:[
      {id:"h1",stem:"Wann öffnet das Büro am Dienstag?",options:["Um acht Uhr.","Um elf Uhr.","Um zwölf Uhr."],correctIndex:1},
      {id:"h2",stem:"Wann sollen Personen mit einem frühen Termin anrufen?",options:["Montagnachmittag.","Dienstagmorgen.","Montag zwischen acht und zwölf Uhr."],correctIndex:2},
      {id:"h3",stem:"Wo bekommt man das Formular, wenn man es nicht online ausfüllen kann?",options:["Am Empfang.","Bei der Hausverwaltung.","Nur per Post."],correctIndex:0},
    ],
  },
};

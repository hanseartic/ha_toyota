(() => {
  const DAYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];
  const TEXT = {
    en: {
      title: "Charging schedules",
      unavailable: "Charging schedules are unavailable or unknown.",
      missing: "The charging schedules attribute is unavailable.",
      empty: "No charging schedules reported.",
      create: "Add schedule",
      edit: "Edit",
      remove: "Delete",
      enabled: "Enabled",
      disabled: "Disabled",
      startOnly: "Start only",
      startEnd: "Start and end",
      start: "Start time",
      end: "End time",
      type: "Charging type",
      days: "Weekdays",
      save: "Save",
      cancel: "Cancel",
      createTitle: "New schedule",
      editTitle: "Edit schedule",
      confirm: "Delete schedule {id}?",
      invalid: "Choose at least one weekday and valid minute-precision times.",
      unsupported:
        "This schedule contains unsupported or incomplete data and cannot be edited safely.",
      stale:
        "This schedule has changed or is no longer available. Cancel and reopen it before saving.",
      failed:
        "Request failed: {error}. Check the vehicle's reported schedules before retrying.",
      success:
        "Toyota acknowledged the request. This does not guarantee that the vehicle applied it. A refresh is requested; the sensor may take time to update. Check it before retrying.",
      caveat:
        "Toyota acknowledgement does not guarantee the vehicle applied a change. A refresh is requested after an accepted request; sensor updates may take time. Check the vehicle's reported schedules before retrying.",
      unknown: "Unknown",
      schedule: "Schedule {id}",
      saving: "Sending request or verifying device…",
      verifying:
        "Checking that the sensor belongs to the configured Toyota device…",
      verified:
        "Sensor device verified. The association is checked again before each request.",
      registryMissing:
        "Cannot write: the sensor is missing from the entity registry or has no device.",
      registryMismatch:
        "Cannot write: the sensor belongs to a different device than the configured or previously inferred device_id.",
      registryError:
        "Cannot write: could not verify the sensor's device in the Home Assistant entity registry.",
      registryUnsupported:
        "Cannot write: device inference requires a registered Toyota charging schedules sensor.",
      chooseSensor:
        "Choose a Toyota charging schedules sensor in the card editor.",
      sensorLabel: "Charging schedules sensor",
      deviceLabel: "Device ID (optional YAML override)",
      editorLoading: "Loading Toyota charging schedules sensors...",
      editorVerifying: "Checking the selected sensor's device...",
      editorReady: "Sensor device: {device}",
      editorEmpty: "No matching Toyota charging schedules sensors found.",
      editorError:
        "Could not load or verify the Home Assistant registries: {error}",
      editorInvalid:
        "Choose a registered Toyota charging schedules sensor with a device.",
      editorMismatch:
        "The sensor does not belong to the configured device_id. Clear the selection to choose another vehicle.",
      editorRetry: "Retry registry lookup",
    },
    de: {
      title: "Ladezeitpläne",
      unavailable: "Ladezeitpläne sind nicht verfügbar oder unbekannt.",
      missing: "Das Ladezeitplan-Attribut ist nicht verfügbar.",
      empty: "Keine Ladezeitpläne gemeldet.",
      create: "Zeitplan hinzufügen",
      edit: "Bearbeiten",
      remove: "Löschen",
      enabled: "Aktiviert",
      disabled: "Deaktiviert",
      startOnly: "Nur Start",
      startEnd: "Start und Ende",
      start: "Startzeit",
      end: "Endzeit",
      type: "Ladetyp",
      days: "Wochentage",
      save: "Speichern",
      cancel: "Abbrechen",
      createTitle: "Neuer Zeitplan",
      editTitle: "Zeitplan bearbeiten",
      confirm: "Zeitplan {id} löschen?",
      invalid:
        "Mindestens einen Wochentag und gültige Uhrzeiten mit Minutengenauigkeit wählen.",
      unsupported:
        "Dieser Zeitplan enthält unvollständige oder nicht unterstützte Daten und kann nicht sicher bearbeitet werden.",
      stale:
        "Dieser Zeitplan wurde geändert oder ist nicht mehr verfügbar. Abbrechen und vor dem Speichern erneut öffnen.",
      failed:
        "Anfrage fehlgeschlagen: {error}. Vor einem erneuten Versuch die vom Fahrzeug gemeldeten Zeitpläne prüfen.",
      success:
        "Toyota hat die Anfrage bestätigt. Dies garantiert nicht, dass das Fahrzeug sie übernommen hat. Eine Aktualisierung wurde angefordert; der Sensor kann später aktualisiert werden. Vor einem erneuten Versuch prüfen.",
      caveat:
        "Eine Bestätigung von Toyota garantiert nicht, dass das Fahrzeug die Änderung übernommen hat. Nach einer angenommenen Anfrage wird eine Aktualisierung angefordert; der Sensor kann später aktualisiert werden. Vor einem erneuten Versuch die gemeldeten Zeitpläne prüfen.",
      unknown: "Unbekannt",
      schedule: "Zeitplan {id}",
      saving: "Anfrage wird gesendet oder Gerät geprüft…",
      verifying:
        "Es wird geprüft, ob der Sensor zum konfigurierten Toyota-Gerät gehört…",
      verified:
        "Sensorgerät bestätigt. Die Zuordnung wird vor jeder Anfrage erneut geprüft.",
      registryMissing:
        "Schreiben nicht möglich: Der Sensor fehlt im Entitätsregister oder hat kein Gerät.",
      registryMismatch:
        "Schreiben nicht möglich: Der Sensor gehört nicht zum Gerät der konfigurierten oder zuvor ermittelten device_id.",
      registryError:
        "Schreiben nicht möglich: Das Sensorgerät konnte im Home Assistant Entitätsregister nicht geprüft werden.",
      registryUnsupported:
        "Schreiben nicht möglich: Die Geräteermittlung erfordert einen registrierten Toyota-Ladezeitplan-Sensor.",
      chooseSensor:
        "Im Karteneditor einen Toyota-Ladezeitplan-Sensor auswählen.",
      sensorLabel: "Ladezeitplan-Sensor",
      deviceLabel: "Geräte-ID (optionale YAML-Vorgabe)",
      editorLoading: "Toyota-Ladezeitplan-Sensoren werden geladen...",
      editorVerifying: "Das Gerät des ausgewählten Sensors wird geprüft...",
      editorReady: "Sensorgerät: {device}",
      editorEmpty: "Keine passenden Toyota-Ladezeitplan-Sensoren gefunden.",
      editorError:
        "Home Assistant Register konnten nicht geladen oder geprüft werden: {error}",
      editorInvalid:
        "Einen registrierten Toyota-Ladezeitplan-Sensor mit Gerät auswählen.",
      editorMismatch:
        "Der Sensor gehört nicht zur konfigurierten device_id. Auswahl leeren, um ein anderes Fahrzeug auszuwählen.",
      editorRetry: "Register erneut abfragen",
    },
  };
  const TEXT_KEYS = Object.keys(TEXT.en);
  // Locale arrays follow the key order of the English catalog.
  const ADDITIONAL_TEXT = {
    bg: [
      "Графици за зареждане",
      "Графиците за зареждане не са налични или са неизвестни.",
      "Атрибутът с графиците за зареждане не е наличен.",
      "Няма отчетени графици за зареждане.",
      "Добавяне на график",
      "Редактиране",
      "Изтриване",
      "Включен",
      "Изключен",
      "Само начало",
      "Начало и край",
      "Начален час",
      "Краен час",
      "Тип зареждане",
      "Дни от седмицата",
      "Запазване",
      "Отказ",
      "Нов график",
      "Редактиране на график",
      "Изтриване на график {id}?",
      "Изберете поне един ден и валидни часове с точност до минута.",
      "Графикът съдържа неподдържани или непълни данни и не може да се редактира безопасно.",
      "Графикът е променен или вече не е наличен. Откажете и го отворете отново.",
      "Неуспешна заявка: {error}. Проверете графиците на автомобила преди повторен опит.",
      "Toyota прие заявката, но прилагането ѝ от автомобила не е гарантирано. Поискана е актуализация; сензорът може да се обнови по-късно. Проверете преди повторен опит.",
      "Потвърждението от Toyota не гарантира прилагане от автомобила. След приета заявка се иска актуализация; проверете отчетените графици преди повторен опит.",
      "Неизвестно",
      "График {id}",
      "Изпращане на заявка или проверка на устройството…",
      "Проверка дали сензорът принадлежи на конфигурираното Toyota устройство…",
      "Устройството на сензора е потвърдено. Връзката се проверява преди всяка заявка.",
      "Не може да се записва: сензорът липсва в регистъра или няма устройство.",
      "Не може да се записва: сензорът принадлежи на друго устройство от конфигурираното device_id.",
      "Не може да се записва: устройството на сензора не може да се провери в регистъра на Home Assistant.",
      "Не може да се записва: за определяне на устройството е нужен регистриран Toyota сензор за графици.",
      "Изберете Toyota сензор за графици в редактора на картата.",
      "Сензор за графици за зареждане",
      "ID на устройство (незадължителна YAML замяна)",
      "Зареждане на Toyota сензорите за графици…",
      "Проверка на устройството на избрания сензор…",
      "Устройство на сензора: {device}",
      "Не са намерени съответстващи Toyota сензори за графици.",
      "Регистраторите на Home Assistant не могат да бъдат заредени или проверени: {error}",
      "Изберете регистриран Toyota сензор за графици с устройство.",
      "Сензорът не принадлежи на конфигурираното device_id. Изчистете избора за друго превозно средство.",
      "Повторна проверка на регистъра",
    ],
    ca: [
      "Horaris de càrrega",
      "Els horaris de càrrega no estan disponibles o són desconeguts.",
      "L'atribut dels horaris de càrrega no està disponible.",
      "No s'han informat horaris de càrrega.",
      "Afegeix un horari",
      "Edita",
      "Suprimeix",
      "Activat",
      "Desactivat",
      "Només inici",
      "Inici i final",
      "Hora d'inici",
      "Hora de finalització",
      "Tipus de càrrega",
      "Dies de la setmana",
      "Desa",
      "Cancel·la",
      "Horari nou",
      "Edita l'horari",
      "Suprimeix l'horari {id}?",
      "Tria com a mínim un dia i hores vàlides amb precisió de minut.",
      "Aquest horari té dades incompletes o no compatibles i no es pot editar amb seguretat.",
      "L'horari ha canviat o ja no està disponible. Cancel·la i torna a obrir-lo.",
      "La sol·licitud ha fallat: {error}. Comprova els horaris del vehicle abans de tornar-ho a provar.",
      "Toyota ha acceptat la sol·licitud, però no es garanteix que el vehicle l'apliqui. S'ha demanat una actualització; el sensor pot trigar. Comprova-ho abans de reintentar.",
      "La confirmació de Toyota no garanteix que el vehicle apliqui el canvi. Després d'acceptar la sol·licitud es demana una actualització; comprova els horaris abans de reintentar.",
      "Desconegut",
      "Horari {id}",
      "Enviant la sol·licitud o verificant el dispositiu…",
      "Comprovant que el sensor pertanyi al dispositiu Toyota configurat…",
      "Dispositiu del sensor verificat. Se'n comprova l'associació abans de cada sol·licitud.",
      "No es pot escriure: falta el sensor al registre d'entitats o no té cap dispositiu.",
      "No es pot escriure: el sensor pertany a un dispositiu diferent del device_id configurat.",
      "No es pot escriure: no s'ha pogut verificar el dispositiu al registre d'entitats de Home Assistant.",
      "No es pot escriure: cal un sensor Toyota d'horaris registrat per inferir el dispositiu.",
      "Tria un sensor Toyota d'horaris de càrrega a l'editor de la targeta.",
      "Sensor d'horaris de càrrega",
      "ID del dispositiu (sobreescriptura YAML opcional)",
      "Carregant els sensors Toyota d'horaris de càrrega…",
      "Comprovant el dispositiu del sensor seleccionat…",
      "Dispositiu del sensor: {device}",
      "No s'han trobat sensors Toyota d'horaris coincidents.",
      "No s'han pogut carregar o verificar els registres de Home Assistant: {error}",
      "Tria un sensor Toyota d'horaris registrat amb un dispositiu.",
      "El sensor no pertany al device_id configurat. Esborra la selecció per triar un altre vehicle.",
      "Torna a consultar el registre",
    ],
    cs: [
      "Plány nabíjení",
      "Plány nabíjení nejsou dostupné nebo jejich stav není znám.",
      "Atribut plánů nabíjení není dostupný.",
      "Nejsou hlášeny žádné plány nabíjení.",
      "Přidat plán",
      "Upravit",
      "Smazat",
      "Povoleno",
      "Zakázáno",
      "Pouze začátek",
      "Začátek a konec",
      "Čas začátku",
      "Čas konce",
      "Typ nabíjení",
      "Dny v týdnu",
      "Uložit",
      "Zrušit",
      "Nový plán",
      "Upravit plán",
      "Smazat plán {id}?",
      "Vyberte alespoň jeden den a platné časy s přesností na minuty.",
      "Plán obsahuje nepodporovaná nebo neúplná data a nelze jej bezpečně upravit.",
      "Plán se změnil nebo již není dostupný. Zrušte úpravy a znovu jej otevřete.",
      "Požadavek selhal: {error}. Před opakováním zkontrolujte plány hlášené vozidlem.",
      "Toyota požadavek přijala, ale použití ve vozidle není zaručeno. Byla vyžádána aktualizace; senzor se může obnovit později. Před opakováním stav ověřte.",
      "Potvrzení od Toyoty nezaručuje použití změny ve vozidle. Po přijetí požadavku se žádá aktualizace; před opakováním zkontrolujte hlášené plány.",
      "Neznámé",
      "Plán {id}",
      "Odesílání požadavku nebo ověřování zařízení…",
      "Ověřuje se, zda senzor patří ke nakonfigurovanému zařízení Toyota…",
      "Zařízení senzoru ověřeno. Přiřazení se kontroluje před každým požadavkem.",
      "Nelze zapisovat: senzor chybí v registru entit nebo nemá zařízení.",
      "Nelze zapisovat: senzor patří k jinému zařízení než ke nakonfigurovanému device_id.",
      "Nelze zapisovat: zařízení senzoru nelze ověřit v registru entit Home Assistant.",
      "Nelze zapisovat: odvození zařízení vyžaduje registrovaný senzor plánů nabíjení Toyota.",
      "V editoru karty vyberte senzor plánů nabíjení Toyota.",
      "Senzor plánů nabíjení",
      "ID zařízení (volitelné přepsání YAML)",
      "Načítání senzorů plánů nabíjení Toyota…",
      "Ověřování zařízení vybraného senzoru…",
      "Zařízení senzoru: {device}",
      "Nebyly nalezeny odpovídající senzory plánů nabíjení Toyota.",
      "Registry Home Assistant se nepodařilo načíst nebo ověřit: {error}",
      "Vyberte registrovaný senzor plánů nabíjení Toyota se zařízením.",
      "Senzor nepatří ke nakonfigurovanému device_id. Vymažte výběr a zvolte jiné vozidlo.",
      "Zkusit znovu načíst registry",
    ],
    da: [
      "Opladningsplaner",
      "Opladningsplaner er utilgængelige eller ukendte.",
      "Attributten for opladningsplaner er utilgængelig.",
      "Ingen opladningsplaner rapporteret.",
      "Tilføj plan",
      "Rediger",
      "Slet",
      "Aktiveret",
      "Deaktiveret",
      "Kun start",
      "Start og slut",
      "Starttid",
      "Sluttid",
      "Opladningstype",
      "Ugedage",
      "Gem",
      "Annuller",
      "Ny plan",
      "Rediger plan",
      "Slet plan {id}?",
      "Vælg mindst én ugedag og gyldige tider med minutpræcision.",
      "Planen indeholder data, der ikke understøttes eller er ufuldstændige, og kan ikke redigeres sikkert.",
      "Planen er ændret eller ikke længere tilgængelig. Annuller, og åbn den igen.",
      "Anmodningen mislykkedes: {error}. Kontrollér bilens rapporterede planer før et nyt forsøg.",
      "Toyota har accepteret anmodningen, men bilen anvender den ikke nødvendigvis. Opdatering er anmodet; sensoren kan blive opdateret senere. Kontrollér før nyt forsøg.",
      "Toyotas kvittering garanterer ikke, at bilen anvender ændringen. En opdatering anmodes efter accept; kontrollér bilens planer før nyt forsøg.",
      "Ukendt",
      "Plan {id}",
      "Sender anmodning eller kontrollerer enhed…",
      "Kontrollerer, om sensoren tilhører den konfigurerede Toyota-enhed…",
      "Sensorens enhed er bekræftet. Tilknytningen kontrolleres før hver anmodning.",
      "Kan ikke skrive: Sensoren mangler i entitetsregistret eller har ingen enhed.",
      "Kan ikke skrive: Sensoren tilhører en anden enhed end det konfigurerede device_id.",
      "Kan ikke skrive: Sensorens enhed kunne ikke bekræftes i Home Assistants entitetsregister.",
      "Kan ikke skrive: Enhedsbestemmelse kræver en registreret Toyota-opladningsplansensor.",
      "Vælg en Toyota-opladningsplansensor i korteditoren.",
      "Opladningsplansensor",
      "Enheds-id (valgfri YAML-tilsidesættelse)",
      "Indlæser Toyota-opladningsplansensorer…",
      "Kontrollerer den valgte sensors enhed…",
      "Sensorens enhed: {device}",
      "Ingen matchende Toyota-opladningsplansensorer fundet.",
      "Home Assistant-registre kunne ikke indlæses eller kontrolleres: {error}",
      "Vælg en registreret Toyota-opladningsplansensor med en enhed.",
      "Sensoren tilhører ikke det konfigurerede device_id. Ryd valget for at vælge en anden bil.",
      "Prøv registeropslag igen",
    ],
    el: [
      "Προγράμματα φόρτισης",
      "Τα προγράμματα φόρτισης δεν είναι διαθέσιμα ή είναι άγνωστα.",
      "Το χαρακτηριστικό προγραμμάτων φόρτισης δεν είναι διαθέσιμο.",
      "Δεν αναφέρθηκαν προγράμματα φόρτισης.",
      "Προσθήκη προγράμματος",
      "Επεξεργασία",
      "Διαγραφή",
      "Ενεργό",
      "Ανενεργό",
      "Μόνο έναρξη",
      "Έναρξη και λήξη",
      "Ώρα έναρξης",
      "Ώρα λήξης",
      "Τύπος φόρτισης",
      "Ημέρες εβδομάδας",
      "Αποθήκευση",
      "Ακύρωση",
      "Νέο πρόγραμμα",
      "Επεξεργασία προγράμματος",
      "Διαγραφή προγράμματος {id}?",
      "Επιλέξτε τουλάχιστον μία ημέρα και έγκυρες ώρες ακρίβειας λεπτού.",
      "Το πρόγραμμα περιέχει μη υποστηριζόμενα ή ελλιπή δεδομένα και δεν μπορεί να τροποποιηθεί με ασφάλεια.",
      "Το πρόγραμμα άλλαξε ή δεν είναι πλέον διαθέσιμο. Ακυρώστε και ανοίξτε το ξανά.",
      "Αποτυχία αιτήματος: {error}. Ελέγξτε τα προγράμματα του οχήματος πριν από νέα προσπάθεια.",
      "Η Toyota αποδέχτηκε το αίτημα, αλλά δεν εγγυάται την εφαρμογή του από το όχημα. Ζητήθηκε ανανέωση· ο αισθητήρας μπορεί να ενημερωθεί αργότερα. Ελέγξτε πριν από νέα προσπάθεια.",
      "Η επιβεβαίωση της Toyota δεν εγγυάται εφαρμογή της αλλαγής. Μετά την αποδοχή ζητείται ανανέωση· ελέγξτε τα προγράμματα πριν από νέα προσπάθεια.",
      "Άγνωστο",
      "Πρόγραμμα {id}",
      "Αποστολή αιτήματος ή επαλήθευση συσκευής…",
      "Έλεγχος ότι ο αισθητήρας ανήκει στην καθορισμένη συσκευή Toyota…",
      "Η συσκευή του αισθητήρα επαληθεύτηκε. Η συσχέτιση ελέγχεται πριν από κάθε αίτημα.",
      "Δεν είναι δυνατή η εγγραφή: ο αισθητήρας λείπει από το μητρώο ή δεν έχει συσκευή.",
      "Δεν είναι δυνατή η εγγραφή: ο αισθητήρας ανήκει σε διαφορετική συσκευή από το device_id.",
      "Δεν είναι δυνατή η εγγραφή: δεν ήταν δυνατή η επαλήθευση της συσκευής στο μητρώο του Home Assistant.",
      "Δεν είναι δυνατή η εγγραφή: απαιτείται καταχωρημένος αισθητήρας προγραμμάτων Toyota για εύρεση συσκευής.",
      "Επιλέξτε αισθητήρα προγραμμάτων φόρτισης Toyota στον επεξεργαστή κάρτας.",
      "Αισθητήρας προγραμμάτων φόρτισης",
      "Αναγνωριστικό συσκευής (προαιρετική παράκαμψη YAML)",
      "Φόρτωση αισθητήρων προγραμμάτων φόρτισης Toyota…",
      "Έλεγχος συσκευής του επιλεγμένου αισθητήρα…",
      "Συσκευή αισθητήρα: {device}",
      "Δεν βρέθηκαν αντίστοιχοι αισθητήρες προγραμμάτων Toyota.",
      "Δεν ήταν δυνατή η φόρτωση ή επαλήθευση των μητρώων Home Assistant: {error}",
      "Επιλέξτε καταχωρημένο αισθητήρα προγραμμάτων Toyota με συσκευή.",
      "Ο αισθητήρας δεν ανήκει στο καθορισμένο device_id. Καθαρίστε την επιλογή για άλλο όχημα.",
      "Επανάληψη αναζήτησης μητρώου",
    ],
    es: [
      "Horarios de carga",
      "Los horarios de carga no están disponibles o se desconocen.",
      "El atributo de horarios de carga no está disponible.",
      "No se han comunicado horarios de carga.",
      "Añadir horario",
      "Editar",
      "Eliminar",
      "Activado",
      "Desactivado",
      "Solo inicio",
      "Inicio y fin",
      "Hora de inicio",
      "Hora de fin",
      "Tipo de carga",
      "Días de la semana",
      "Guardar",
      "Cancelar",
      "Nuevo horario",
      "Editar horario",
      "¿Eliminar el horario {id}?",
      "Elige al menos un día y horas válidas con precisión de minutos.",
      "Este horario contiene datos no compatibles o incompletos y no se puede editar de forma segura.",
      "El horario ha cambiado o ya no está disponible. Cancela y vuelve a abrirlo.",
      "Error en la solicitud: {error}. Comprueba los horarios del vehículo antes de reintentar.",
      "Toyota ha aceptado la solicitud, pero no garantiza que el vehículo la aplique. Se ha solicitado una actualización; el sensor puede tardar. Comprueba antes de reintentar.",
      "La confirmación de Toyota no garantiza que el vehículo aplique el cambio. Tras aceptar la solicitud se pide una actualización; comprueba los horarios antes de reintentar.",
      "Desconocido",
      "Horario {id}",
      "Enviando solicitud o verificando dispositivo…",
      "Comprobando que el sensor pertenece al dispositivo Toyota configurado…",
      "Dispositivo del sensor verificado. La asociación se comprueba antes de cada solicitud.",
      "No se puede escribir: falta el sensor en el registro de entidades o no tiene dispositivo.",
      "No se puede escribir: el sensor pertenece a un dispositivo distinto del device_id configurado.",
      "No se puede escribir: no se pudo verificar el dispositivo en el registro de Home Assistant.",
      "No se puede escribir: para inferir el dispositivo se necesita un sensor Toyota de horarios registrado.",
      "Elige un sensor Toyota de horarios de carga en el editor de la tarjeta.",
      "Sensor de horarios de carga",
      "ID del dispositivo (sobrescritura YAML opcional)",
      "Cargando sensores Toyota de horarios de carga…",
      "Comprobando el dispositivo del sensor seleccionado…",
      "Dispositivo del sensor: {device}",
      "No se encontraron sensores Toyota de horarios coincidentes.",
      "No se pudieron cargar o verificar los registros de Home Assistant: {error}",
      "Elige un sensor Toyota de horarios registrado con un dispositivo.",
      "El sensor no pertenece al device_id configurado. Borra la selección para elegir otro vehículo.",
      "Reintentar consulta del registro",
    ],
    et: [
      "Laadimisgraafikud",
      "Laadimisgraafikud pole saadaval või on teadmata.",
      "Laadimisgraafikute atribuut pole saadaval.",
      "Laadimisgraafikuid pole teatatud.",
      "Lisa graafik",
      "Muuda",
      "Kustuta",
      "Lubatud",
      "Keelatud",
      "Ainult algus",
      "Algus ja lõpp",
      "Algusaeg",
      "Lõppaeg",
      "Laadimise tüüp",
      "Nädalapäevad",
      "Salvesta",
      "Tühista",
      "Uus graafik",
      "Muuda graafikut",
      "Kustuta graafik {id}?",
      "Vali vähemalt üks nädalapäev ja kehtivad minutitäpsusega kellaajad.",
      "Graafik sisaldab toetamata või puudulikke andmeid ega ole ohutult muudetav.",
      "Graafik on muutunud või pole enam saadaval. Tühista ja ava see uuesti.",
      "Päring nurjus: {error}. Kontrolli enne uuesti proovimist sõiduki graafikuid.",
      "Toyota võttis päringu vastu, kuid sõiduk ei pruugi seda rakendada. Värskendust taotleti; anduri uuenemine võib võtta aega. Kontrolli enne kordamist.",
      "Toyota kinnitus ei taga muudatuse rakendamist sõidukis. Pärast päringu vastuvõttu taotletakse värskendust; kontrolli graafikuid enne kordamist.",
      "Teadmata",
      "Graafik {id}",
      "Päringu saatmine või seadme kontrollimine…",
      "Kontrollitakse, kas andur kuulub seadistatud Toyota seadmele…",
      "Anduri seade kinnitatud. Seost kontrollitakse enne iga päringut.",
      "Kirjutamine pole võimalik: andur puudub olemiregistrist või sellel pole seadet.",
      "Kirjutamine pole võimalik: andur kuulub muule seadmele kui seadistatud device_id.",
      "Kirjutamine pole võimalik: anduri seadet ei saanud Home Assistanti olemiregistris kontrollida.",
      "Kirjutamine pole võimalik: seadme tuvastamiseks on vaja registreeritud Toyota laadimisgraafiku andurit.",
      "Vali kaardiredaktoris Toyota laadimisgraafiku andur.",
      "Laadimisgraafiku andur",
      "Seadme ID (valikuline YAML-i override)",
      "Toyota laadimisgraafiku andurite laadimine…",
      "Valitud anduri seadme kontrollimine…",
      "Anduri seade: {device}",
      "Sobivaid Toyota laadimisgraafiku andureid ei leitud.",
      "Home Assistanti registreid ei saanud laadida ega kontrollida: {error}",
      "Vali registreeritud Toyota laadimisgraafiku andur koos seadmega.",
      "Andur ei kuulu seadistatud device_id juurde. Teise sõiduki valimiseks tühjenda valik.",
      "Proovi registri päringut uuesti",
    ],
    fi: [
      "Latausaikataulut",
      "Latausaikataulut eivät ole käytettävissä tai niiden tila on tuntematon.",
      "Latausaikataulujen määrite ei ole käytettävissä.",
      "Latausaikatauluja ei ilmoitettu.",
      "Lisää aikataulu",
      "Muokkaa",
      "Poista",
      "Käytössä",
      "Ei käytössä",
      "Vain aloitus",
      "Aloitus ja lopetus",
      "Aloitusaika",
      "Lopetusaika",
      "Lataustyyppi",
      "Viikonpäivät",
      "Tallenna",
      "Peruuta",
      "Uusi aikataulu",
      "Muokkaa aikataulua",
      "Poistetaanko aikataulu {id}?",
      "Valitse vähintään yksi viikonpäivä ja minuutin tarkkuudella kelvolliset ajat.",
      "Aikataulu sisältää tukemattomia tai puutteellisia tietoja, eikä sitä voi muokata turvallisesti.",
      "Aikataulu on muuttunut tai ei ole enää käytettävissä. Peruuta ja avaa se uudelleen.",
      "Pyyntö epäonnistui: {error}. Tarkista auton ilmoittamat aikataulut ennen uutta yritystä.",
      "Toyota hyväksyi pyynnön, mutta auton toimia ei taata. Päivitystä pyydettiin; anturin päivittyminen voi kestää. Tarkista ennen uutta yritystä.",
      "Toyotan vahvistus ei takaa muutoksen käyttöönottoa autossa. Hyväksytyn pyynnön jälkeen pyydetään päivitys; tarkista aikataulut ennen uutta yritystä.",
      "Tuntematon",
      "Aikataulu {id}",
      "Lähetetään pyyntöä tai tarkistetaan laitetta…",
      "Tarkistetaan, kuuluuko anturi määritettyyn Toyota-laitteeseen…",
      "Anturin laite vahvistettu. Yhteys tarkistetaan ennen jokaista pyyntöä.",
      "Kirjoitus ei onnistu: anturi puuttuu entiteettirekisteristä tai sillä ei ole laitetta.",
      "Kirjoitus ei onnistu: anturi kuuluu eri laitteeseen kuin määritetty device_id.",
      "Kirjoitus ei onnistu: anturin laitetta ei voitu tarkistaa Home Assistantin entiteettirekisteristä.",
      "Kirjoitus ei onnistu: laitteen päättely edellyttää rekisteröityä Toyota-latausaikatauluanturia.",
      "Valitse Toyota-latausaikatauluanturi kortin editorissa.",
      "Latausaikatauluanturi",
      "Laitetunnus (valinnainen YAML-ohitus)",
      "Ladataan Toyota-latausaikatauluantureita…",
      "Tarkistetaan valitun anturin laitetta…",
      "Anturin laite: {device}",
      "Vastaavia Toyota-latausaikatauluantureita ei löytynyt.",
      "Home Assistant -rekistereitä ei voitu ladata tai tarkistaa: {error}",
      "Valitse rekisteröity Toyota-latausaikatauluanturi, jolla on laite.",
      "Anturi ei kuulu määritettyyn device_id:hen. Tyhjennä valinta valitaksesi toisen auton.",
      "Yritä rekisterihakua uudelleen",
    ],
    fr: [
      "Horaires de recharge",
      "Les horaires de recharge sont indisponibles ou inconnus.",
      "L'attribut des horaires de recharge est indisponible.",
      "Aucun horaire de recharge signalé.",
      "Ajouter un horaire",
      "Modifier",
      "Supprimer",
      "Activé",
      "Désactivé",
      "Début uniquement",
      "Début et fin",
      "Heure de début",
      "Heure de fin",
      "Type de recharge",
      "Jours de la semaine",
      "Enregistrer",
      "Annuler",
      "Nouvel horaire",
      "Modifier l'horaire",
      "Supprimer l'horaire {id} ?",
      "Choisissez au moins un jour et des heures valides à la minute.",
      "Cet horaire contient des données non prises en charge ou incomplètes et ne peut pas être modifié sans risque.",
      "Cet horaire a changé ou n'est plus disponible. Annulez et ouvrez-le à nouveau.",
      "Échec de la requête : {error}. Vérifiez les horaires du véhicule avant de réessayer.",
      "Toyota a accepté la requête, mais son application par le véhicule n'est pas garantie. Une actualisation est demandée ; le capteur peut tarder. Vérifiez avant de réessayer.",
      "L'accusé de réception de Toyota ne garantit pas l'application du changement. Une actualisation est demandée après acceptation ; vérifiez les horaires avant de réessayer.",
      "Inconnu",
      "Horaire {id}",
      "Envoi de la requête ou vérification de l'appareil…",
      "Vérification de l'association du capteur à l'appareil Toyota configuré…",
      "Appareil du capteur vérifié. L'association est contrôlée avant chaque requête.",
      "Écriture impossible : le capteur manque dans le registre d'entités ou n'a pas d'appareil.",
      "Écriture impossible : le capteur appartient à un autre appareil que le device_id configuré.",
      "Écriture impossible : l'appareil du capteur n'a pas pu être vérifié dans le registre Home Assistant.",
      "Écriture impossible : l'inférence de l'appareil exige un capteur Toyota d'horaires enregistré.",
      "Choisissez un capteur Toyota d'horaires de recharge dans l'éditeur de carte.",
      "Capteur d'horaires de recharge",
      "ID d'appareil (remplacement YAML facultatif)",
      "Chargement des capteurs Toyota d'horaires de recharge…",
      "Vérification de l'appareil du capteur sélectionné…",
      "Appareil du capteur : {device}",
      "Aucun capteur Toyota d'horaires correspondant trouvé.",
      "Impossible de charger ou vérifier les registres Home Assistant : {error}",
      "Choisissez un capteur Toyota d'horaires enregistré avec un appareil.",
      "Le capteur n'appartient pas au device_id configuré. Effacez la sélection pour choisir un autre véhicule.",
      "Réessayer la recherche dans le registre",
    ],
    ga: [
      "Sceidil luchtaithe",
      "Níl sceidil luchtaithe ar fáil nó níl siad ar eolas.",
      "Níl tréith na sceideal luchtaithe ar fáil.",
      "Níor tuairiscíodh aon sceideal luchtaithe.",
      "Cuir sceideal leis",
      "Cuir in eagar",
      "Scrios",
      "Cumasaithe",
      "Díchumasaithe",
      "Tús amháin",
      "Tús agus deireadh",
      "Am tosaithe",
      "Am deiridh",
      "Cineál luchtaithe",
      "Laethanta na seachtaine",
      "Sábháil",
      "Cealaigh",
      "Sceideal nua",
      "Cuir sceideal in eagar",
      "Scrios sceideal {id}?",
      "Roghnaigh lá amháin ar a laghad agus amanna bailí de réir nóiméid.",
      "Tá sonraí nach dtacaítear leo nó sonraí neamhiomlána sa sceideal seo; ní féidir é a chur in eagar go sábháilte.",
      "Tá an sceideal athraithe nó níl sé ar fáil a thuilleadh. Cealaigh agus oscail arís é.",
      "Theip ar an iarratas: {error}. Seiceáil sceidil thuairiscithe an chairr sula ndéanann tú iarracht arís.",
      "Ghlac Toyota leis an iarratas, ach ní ráthaítear go gcuirfidh an carr i bhfeidhm é. Iarradh athnuachan; seans go dtógfaidh an braiteoir am. Seiceáil roimh athiarracht.",
      "Ní ráthaíonn admháil Toyota go gcuirfidh an carr an t-athrú i bhfeidhm. Iarrtar athnuachan tar éis glactha; seiceáil na sceidil roimh athiarracht.",
      "Anaithnid",
      "Sceideal {id}",
      "Iarratas á sheoladh nó gléas á fhíorú…",
      "Ag seiceáil an mbaineann an braiteoir leis an ngléas Toyota cumraithe…",
      "Fíoraíodh gléas an bhraiteora. Seiceáiltear an nasc roimh gach iarratas.",
      "Ní féidir scríobh: tá an braiteoir ar iarraidh ón gclár eintiteas nó níl gléas aige.",
      "Ní féidir scríobh: baineann an braiteoir le gléas eile seachas an device_id cumraithe.",
      "Ní féidir scríobh: níorbh fhéidir gléas an bhraiteora a fhíorú i gclár eintiteas Home Assistant.",
      "Ní féidir scríobh: teastaíonn braiteoir sceideal luchtaithe Toyota cláraithe chun gléas a aimsiú.",
      "Roghnaigh braiteoir sceideal luchtaithe Toyota in eagarthóir an chárta.",
      "Braiteoir sceideal luchtaithe",
      "Aitheantas gléis (forscríobh YAML roghnach)",
      "Braiteoirí sceideal luchtaithe Toyota á lódáil…",
      "Gléas an bhraiteora roghnaithe á sheiceáil…",
      "Gléas braiteora: {device}",
      "Níor aimsíodh braiteoirí sceideal luchtaithe Toyota comhoiriúnacha.",
      "Níorbh fhéidir cláir Home Assistant a lódáil ná a fhíorú: {error}",
      "Roghnaigh braiteoir sceideal luchtaithe Toyota cláraithe a bhfuil gléas aige.",
      "Ní bhaineann an braiteoir leis an device_id cumraithe. Glan an rogha chun carr eile a roghnú.",
      "Bain triail eile as cuardach an chláir",
    ],
    hr: [
      "Rasporedi punjenja",
      "Rasporedi punjenja nisu dostupni ili su nepoznati.",
      "Atribut rasporeda punjenja nije dostupan.",
      "Nema prijavljenih rasporeda punjenja.",
      "Dodaj raspored",
      "Uredi",
      "Izbriši",
      "Omogućeno",
      "Onemogućeno",
      "Samo početak",
      "Početak i kraj",
      "Vrijeme početka",
      "Vrijeme završetka",
      "Vrsta punjenja",
      "Dani u tjednu",
      "Spremi",
      "Odustani",
      "Novi raspored",
      "Uredi raspored",
      "Izbrisati raspored {id}?",
      "Odaberite barem jedan dan i valjana vremena preciznosti minute.",
      "Raspored sadrži nepodržane ili nepotpune podatke i ne može se sigurno uređivati.",
      "Raspored je promijenjen ili više nije dostupan. Odustanite i ponovno ga otvorite.",
      "Zahtjev nije uspio: {error}. Provjerite rasporede vozila prije ponovnog pokušaja.",
      "Toyota je prihvatila zahtjev, ali primjena u vozilu nije zajamčena. Zatraženo je osvježavanje; senzor se može kasnije ažurirati. Provjerite prije ponovnog pokušaja.",
      "Potvrda Toyote ne jamči primjenu promjene u vozilu. Nakon prihvaćanja traži se osvježavanje; prije ponovnog pokušaja provjerite rasporede.",
      "Nepoznato",
      "Raspored {id}",
      "Slanje zahtjeva ili provjera uređaja…",
      "Provjera pripada li senzor konfiguriranom Toyota uređaju…",
      "Uređaj senzora potvrđen. Povezanost se provjerava prije svakog zahtjeva.",
      "Nije moguće pisati: senzor nedostaje u registru entiteta ili nema uređaj.",
      "Nije moguće pisati: senzor pripada drugom uređaju od konfiguriranog device_id.",
      "Nije moguće pisati: uređaj senzora nije moguće provjeriti u registru Home Assistanta.",
      "Nije moguće pisati: za određivanje uređaja potreban je registrirani Toyota senzor rasporeda punjenja.",
      "Odaberite Toyota senzor rasporeda punjenja u uređivaču kartice.",
      "Senzor rasporeda punjenja",
      "ID uređaja (neobavezna YAML zamjena)",
      "Učitavanje Toyota senzora rasporeda punjenja…",
      "Provjera uređaja odabranog senzora…",
      "Uređaj senzora: {device}",
      "Nema odgovarajućih Toyota senzora rasporeda punjenja.",
      "Nije moguće učitati ili provjeriti registre Home Assistanta: {error}",
      "Odaberite registrirani Toyota senzor rasporeda punjenja s uređajem.",
      "Senzor ne pripada konfiguriranom device_id. Očistite odabir za drugo vozilo.",
      "Ponovno pokušaj pretraživanje registra",
    ],
    hu: [
      "Töltési ütemezések",
      "A töltési ütemezések nem érhetők el vagy ismeretlenek.",
      "A töltési ütemezések attribútuma nem érhető el.",
      "Nincs jelentett töltési ütemezés.",
      "Ütemezés hozzáadása",
      "Szerkesztés",
      "Törlés",
      "Engedélyezve",
      "Letiltva",
      "Csak kezdés",
      "Kezdés és befejezés",
      "Kezdés időpontja",
      "Befejezés időpontja",
      "Töltés típusa",
      "A hét napjai",
      "Mentés",
      "Mégse",
      "Új ütemezés",
      "Ütemezés szerkesztése",
      "Törli a(z) {id} ütemezést?",
      "Válasszon legalább egy napot és perc pontosságú, érvényes időpontokat.",
      "Az ütemezés nem támogatott vagy hiányos adatokat tartalmaz, ezért nem szerkeszthető biztonságosan.",
      "Az ütemezés megváltozott vagy már nem érhető el. Szakítsa meg, majd nyissa meg újra.",
      "A kérés sikertelen: {error}. Újrapróbálás előtt ellenőrizze a jármű ütemezéseit.",
      "A Toyota elfogadta a kérést, de a jármű alkalmazása nem garantált. Frissítés kérve; az érzékelő később frissülhet. Újrapróbálás előtt ellenőrizze.",
      "A Toyota visszaigazolása nem garantálja a módosítás járműbeli alkalmazását. Elfogadás után frissítés kérhető; ellenőrizze az ütemezéseket újrapróbálás előtt.",
      "Ismeretlen",
      "Ütemezés: {id}",
      "Kérés küldése vagy eszköz ellenőrzése…",
      "Annak ellenőrzése, hogy az érzékelő a beállított Toyota-eszközhöz tartozik-e…",
      "Az érzékelő eszköze ellenőrizve. A társítás minden kérés előtt újra ellenőrzésre kerül.",
      "Nem írható: az érzékelő hiányzik az entitásnyilvántartásból vagy nincs eszköze.",
      "Nem írható: az érzékelő más eszközhöz tartozik, mint a beállított device_id.",
      "Nem írható: az érzékelő eszköze nem ellenőrizhető a Home Assistant entitásnyilvántartásában.",
      "Nem írható: az eszköz megállapításához regisztrált Toyota töltésiütemezés-érzékelő szükséges.",
      "Válasszon Toyota töltésiütemezés-érzékelőt a kártyaszerkesztőben.",
      "Töltésiütemezés-érzékelő",
      "Eszközazonosító (nem kötelező YAML-felülírás)",
      "Toyota töltésiütemezés-érzékelők betöltése…",
      "A kiválasztott érzékelő eszközének ellenőrzése…",
      "Érzékelő eszköze: {device}",
      "Nem található megfelelő Toyota töltésiütemezés-érzékelő.",
      "A Home Assistant nyilvántartásai nem tölthetők be vagy ellenőrizhetők: {error}",
      "Válasszon regisztrált, eszközzel rendelkező Toyota töltésiütemezés-érzékelőt.",
      "Az érzékelő nem a beállított device_id eszközhöz tartozik. Másik járműhöz törölje a kijelölést.",
      "Nyilvántartás újbóli lekérdezése",
    ],
    it: [
      "Programmi di ricarica",
      "I programmi di ricarica non sono disponibili o sono sconosciuti.",
      "L'attributo dei programmi di ricarica non è disponibile.",
      "Nessun programma di ricarica segnalato.",
      "Aggiungi programma",
      "Modifica",
      "Elimina",
      "Attivato",
      "Disattivato",
      "Solo inizio",
      "Inizio e fine",
      "Ora di inizio",
      "Ora di fine",
      "Tipo di ricarica",
      "Giorni della settimana",
      "Salva",
      "Annulla",
      "Nuovo programma",
      "Modifica programma",
      "Eliminare il programma {id}?",
      "Scegli almeno un giorno e orari validi con precisione al minuto.",
      "Il programma contiene dati non supportati o incompleti e non può essere modificato in sicurezza.",
      "Il programma è cambiato o non è più disponibile. Annulla e riaprilo.",
      "Richiesta non riuscita: {error}. Controlla i programmi del veicolo prima di riprovare.",
      "Toyota ha accettato la richiesta, ma l'applicazione sul veicolo non è garantita. È stato richiesto un aggiornamento; il sensore potrebbe aggiornarsi più tardi. Controlla prima di riprovare.",
      "La conferma di Toyota non garantisce l'applicazione della modifica sul veicolo. Dopo l'accettazione è richiesto un aggiornamento; controlla i programmi prima di riprovare.",
      "Sconosciuto",
      "Programma {id}",
      "Invio della richiesta o verifica del dispositivo…",
      "Verifica che il sensore appartenga al dispositivo Toyota configurato…",
      "Dispositivo del sensore verificato. L'associazione viene ricontrollata prima di ogni richiesta.",
      "Impossibile scrivere: il sensore manca nel registro entità o non ha un dispositivo.",
      "Impossibile scrivere: il sensore appartiene a un dispositivo diverso dal device_id configurato.",
      "Impossibile scrivere: non è stato possibile verificare il dispositivo nel registro entità di Home Assistant.",
      "Impossibile scrivere: per dedurre il dispositivo serve un sensore Toyota dei programmi di ricarica registrato.",
      "Scegli un sensore Toyota dei programmi di ricarica nell'editor della scheda.",
      "Sensore dei programmi di ricarica",
      "ID dispositivo (override YAML facoltativo)",
      "Caricamento dei sensori Toyota dei programmi di ricarica…",
      "Verifica del dispositivo del sensore selezionato…",
      "Dispositivo del sensore: {device}",
      "Nessun sensore Toyota dei programmi corrispondente trovato.",
      "Impossibile caricare o verificare i registri di Home Assistant: {error}",
      "Scegli un sensore Toyota dei programmi registrato con un dispositivo.",
      "Il sensore non appartiene al device_id configurato. Cancella la selezione per scegliere un altro veicolo.",
      "Riprova la ricerca nel registro",
    ],
    lt: [
      "Įkrovimo tvarkaraščiai",
      "Įkrovimo tvarkaraščiai nepasiekiami arba nežinomi.",
      "Įkrovimo tvarkaraščių atributas nepasiekiamas.",
      "Įkrovimo tvarkaraščių nepranešta.",
      "Pridėti tvarkaraštį",
      "Redaguoti",
      "Ištrinti",
      "Įjungta",
      "Išjungta",
      "Tik pradžia",
      "Pradžia ir pabaiga",
      "Pradžios laikas",
      "Pabaigos laikas",
      "Įkrovimo tipas",
      "Savaitės dienos",
      "Išsaugoti",
      "Atšaukti",
      "Naujas tvarkaraštis",
      "Redaguoti tvarkaraštį",
      "Ištrinti tvarkaraštį {id}?",
      "Pasirinkite bent vieną savaitės dieną ir tinkamą minučių tikslumo laiką.",
      "Tvarkaraštyje yra nepalaikomų arba neišsamių duomenų, todėl jo negalima saugiai redaguoti.",
      "Tvarkaraštis pasikeitė arba nebepasiekiamas. Atšaukite ir atidarykite iš naujo.",
      "Užklausa nepavyko: {error}. Prieš bandydami dar kartą patikrinkite automobilio tvarkaraščius.",
      "Toyota priėmė užklausą, tačiau automobilio pritaikymas negarantuojamas. Paprašyta atnaujinti; jutiklis gali atsinaujinti vėliau. Prieš kartodami patikrinkite.",
      "Toyota patvirtinimas negarantuoja, kad automobilis pritaikys pakeitimą. Priėmus užklausą prašoma atnaujinti; prieš kartodami patikrinkite tvarkaraščius.",
      "Nežinoma",
      "Tvarkaraštis {id}",
      "Siunčiama užklausa arba tikrinamas įrenginys…",
      "Tikrinama, ar jutiklis priklauso sukonfigūruotam Toyota įrenginiui…",
      "Jutiklio įrenginys patvirtintas. Sąsaja tikrinama prieš kiekvieną užklausą.",
      "Negalima rašyti: jutiklio nėra objektų registre arba jis neturi įrenginio.",
      "Negalima rašyti: jutiklis priklauso kitam įrenginiui nei sukonfigūruotas device_id.",
      "Negalima rašyti: nepavyko patikrinti jutiklio įrenginio Home Assistant objektų registre.",
      "Negalima rašyti: įrenginiui nustatyti reikia registruoto Toyota įkrovimo tvarkaraščio jutiklio.",
      "Kortelės redaktoriuje pasirinkite Toyota įkrovimo tvarkaraščio jutiklį.",
      "Įkrovimo tvarkaraščio jutiklis",
      "Įrenginio ID (pasirenkamas YAML pakeitimas)",
      "Įkeliami Toyota įkrovimo tvarkaraščio jutikliai…",
      "Tikrinamas pasirinkto jutiklio įrenginys…",
      "Jutiklio įrenginys: {device}",
      "Atitinkančių Toyota tvarkaraščio jutiklių nerasta.",
      "Nepavyko įkelti arba patikrinti Home Assistant registrų: {error}",
      "Pasirinkite registruotą Toyota tvarkaraščio jutiklį su įrenginiu.",
      "Jutiklis nepriklauso sukonfigūruotam device_id. Išvalykite pasirinkimą, jei norite rinktis kitą automobilį.",
      "Bandyti registro užklausą dar kartą",
    ],
    lv: [
      "Uzlādes grafiki",
      "Uzlādes grafiki nav pieejami vai to statuss nav zināms.",
      "Uzlādes grafiku atribūts nav pieejams.",
      "Nav ziņotu uzlādes grafiku.",
      "Pievienot grafiku",
      "Rediģēt",
      "Dzēst",
      "Iespējots",
      "Atspējots",
      "Tikai sākums",
      "Sākums un beigas",
      "Sākuma laiks",
      "Beigu laiks",
      "Uzlādes veids",
      "Nedēļas dienas",
      "Saglabāt",
      "Atcelt",
      "Jauns grafiks",
      "Rediģēt grafiku",
      "Dzēst grafiku {id}?",
      "Izvēlieties vismaz vienu dienu un derīgus laikus ar minūtes precizitāti.",
      "Grafikā ir neatbalstīti vai nepilnīgi dati, un to nevar droši rediģēt.",
      "Grafiks ir mainīts vai vairs nav pieejams. Atceliet un atveriet to vēlreiz.",
      "Pieprasījums neizdevās: {error}. Pirms atkārtošanas pārbaudiet automašīnas grafikus.",
      "Toyota pieņēma pieprasījumu, taču automašīnas darbība nav garantēta. Pieprasīta atsvaidzināšana; sensors var atjaunoties vēlāk. Pirms atkārtošanas pārbaudiet.",
      "Toyota apstiprinājums negarantē izmaiņu lietošanu automašīnā. Pēc pieņemšanas tiek pieprasīta atsvaidzināšana; pirms atkārtošanas pārbaudiet grafikus.",
      "Nezināms",
      "Grafiks {id}",
      "Sūta pieprasījumu vai pārbauda ierīci…",
      "Pārbauda, vai sensors pieder konfigurētajai Toyota ierīcei…",
      "Sensora ierīce pārbaudīta. Saistība tiek pārbaudīta pirms katra pieprasījuma.",
      "Nevar rakstīt: sensors nav entītiju reģistrā vai tam nav ierīces.",
      "Nevar rakstīt: sensors pieder citai ierīcei, nevis konfigurētajam device_id.",
      "Nevar rakstīt: Home Assistant entītiju reģistrā nevarēja pārbaudīt sensora ierīci.",
      "Nevar rakstīt: ierīces noteikšanai nepieciešams reģistrēts Toyota uzlādes grafiku sensors.",
      "Kartes redaktorā izvēlieties Toyota uzlādes grafiku sensoru.",
      "Uzlādes grafiku sensors",
      "Ierīces ID (neobligāts YAML aizstājējs)",
      "Ielādē Toyota uzlādes grafiku sensorus…",
      "Pārbauda atlasītā sensora ierīci…",
      "Sensora ierīce: {device}",
      "Nav atrasts neviens atbilstošs Toyota grafiku sensors.",
      "Nevarēja ielādēt vai pārbaudīt Home Assistant reģistrus: {error}",
      "Izvēlieties reģistrētu Toyota grafiku sensoru ar ierīci.",
      "Sensors nepieder konfigurētajam device_id. Notīriet izvēli, lai izvēlētos citu automašīnu.",
      "Mēģināt vēlreiz meklēt reģistrā",
    ],
    nb: [
      "Ladeplaner",
      "Ladeplanene er utilgjengelige eller ukjente.",
      "Attributtet for ladeplaner er utilgjengelig.",
      "Ingen ladeplaner rapportert.",
      "Legg til plan",
      "Rediger",
      "Slett",
      "Aktivert",
      "Deaktivert",
      "Bare start",
      "Start og slutt",
      "Starttid",
      "Sluttid",
      "Ladetype",
      "Ukedager",
      "Lagre",
      "Avbryt",
      "Ny plan",
      "Rediger plan",
      "Slette plan {id}?",
      "Velg minst én ukedag og gyldige tider med minuttoppløsning.",
      "Planen inneholder data som ikke støttes eller er ufullstendige, og kan ikke redigeres trygt.",
      "Planen er endret eller ikke lenger tilgjengelig. Avbryt og åpne den på nytt.",
      "Forespørselen mislyktes: {error}. Kontroller bilens rapporterte planer før du prøver igjen.",
      "Toyota godtok forespørselen, men bilen er ikke garantert å bruke den. Oppdatering er forespurt; sensoren kan oppdateres senere. Kontroller før nytt forsøk.",
      "Bekreftelse fra Toyota garanterer ikke at bilen bruker endringen. Oppdatering forespørres etter godkjenning; kontroller planene før nytt forsøk.",
      "Ukjent",
      "Plan {id}",
      "Sender forespørsel eller bekrefter enhet…",
      "Kontrollerer at sensoren tilhører den konfigurerte Toyota-enheten…",
      "Sensorens enhet er bekreftet. Tilknytningen kontrolleres før hver forespørsel.",
      "Kan ikke skrive: Sensoren mangler i enhetsregisteret eller har ingen enhet.",
      "Kan ikke skrive: Sensoren tilhører en annen enhet enn konfigurert device_id.",
      "Kan ikke skrive: Kunne ikke bekrefte sensorens enhet i Home Assistants enhetsregister.",
      "Kan ikke skrive: Enhetsidentifikasjon krever en registrert Toyota-ladeplansensor.",
      "Velg en Toyota-ladeplansensor i kortredigereren.",
      "Ladeplansensor",
      "Enhets-ID (valgfri YAML-overstyring)",
      "Laster Toyota-ladeplansensorer…",
      "Kontrollerer den valgte sensorens enhet…",
      "Sensorens enhet: {device}",
      "Fant ingen samsvarende Toyota-ladeplansensorer.",
      "Kunne ikke laste inn eller bekrefte Home Assistant-registre: {error}",
      "Velg en registrert Toyota-ladeplansensor med en enhet.",
      "Sensoren tilhører ikke konfigurert device_id. Tøm valget for å velge en annen bil.",
      "Prøv registeroppslag på nytt",
    ],
    nl: [
      "Laadschema's",
      "Laadschema's zijn niet beschikbaar of onbekend.",
      "Het attribuut voor laadschema's is niet beschikbaar.",
      "Geen laadschema's gemeld.",
      "Schema toevoegen",
      "Bewerken",
      "Verwijderen",
      "Ingeschakeld",
      "Uitgeschakeld",
      "Alleen start",
      "Start en einde",
      "Starttijd",
      "Eindtijd",
      "Laadtype",
      "Weekdagen",
      "Opslaan",
      "Annuleren",
      "Nieuw schema",
      "Schema bewerken",
      "Schema {id} verwijderen?",
      "Kies minstens één weekdag en geldige tijden op minuutprecisie.",
      "Dit schema bevat niet-ondersteunde of onvolledige gegevens en kan niet veilig worden bewerkt.",
      "Dit schema is gewijzigd of niet meer beschikbaar. Annuleer en open het opnieuw.",
      "Aanvraag mislukt: {error}. Controleer de door het voertuig gemelde schema's voordat u opnieuw probeert.",
      "Toyota heeft de aanvraag geaccepteerd, maar toepassing door het voertuig is niet gegarandeerd. Vernieuwing aangevraagd; de sensor kan later worden bijgewerkt. Controleer vóór opnieuw proberen.",
      "Een bevestiging van Toyota garandeert niet dat het voertuig de wijziging toepast. Na acceptatie wordt vernieuwing aangevraagd; controleer schema's vóór opnieuw proberen.",
      "Onbekend",
      "Schema {id}",
      "Aanvraag verzenden of apparaat controleren…",
      "Controleren of de sensor bij het ingestelde Toyota-apparaat hoort…",
      "Sensorapparaat geverifieerd. De koppeling wordt vóór elke aanvraag opnieuw gecontroleerd.",
      "Schrijven niet mogelijk: de sensor ontbreekt in het entiteitenregister of heeft geen apparaat.",
      "Schrijven niet mogelijk: de sensor hoort bij een ander apparaat dan het ingestelde device_id.",
      "Schrijven niet mogelijk: het sensorapparaat kon niet in het Home Assistant-entiteitenregister worden gecontroleerd.",
      "Schrijven niet mogelijk: voor apparaatdetectie is een geregistreerde Toyota-laadschemasensor nodig.",
      "Kies een Toyota-laadschemasensor in de kaarteditor.",
      "Laadschemasensor",
      "Apparaat-ID (optionele YAML-override)",
      "Toyota-laadschemasensoren laden…",
      "Apparaat van de geselecteerde sensor controleren…",
      "Sensorapparaat: {device}",
      "Geen overeenkomende Toyota-laadschemasensoren gevonden.",
      "Home Assistant-registers konden niet worden geladen of gecontroleerd: {error}",
      "Kies een geregistreerde Toyota-laadschemasensor met een apparaat.",
      "De sensor hoort niet bij het ingestelde device_id. Wis de selectie om een ander voertuig te kiezen.",
      "Register opnieuw opvragen",
    ],
    pl: [
      "Harmonogramy ładowania",
      "Harmonogramy ładowania są niedostępne lub nieznane.",
      "Atrybut harmonogramów ładowania jest niedostępny.",
      "Nie zgłoszono harmonogramów ładowania.",
      "Dodaj harmonogram",
      "Edytuj",
      "Usuń",
      "Włączone",
      "Wyłączone",
      "Tylko początek",
      "Początek i koniec",
      "Godzina rozpoczęcia",
      "Godzina zakończenia",
      "Typ ładowania",
      "Dni tygodnia",
      "Zapisz",
      "Anuluj",
      "Nowy harmonogram",
      "Edytuj harmonogram",
      "Usunąć harmonogram {id}?",
      "Wybierz co najmniej jeden dzień i prawidłowe godziny z dokładnością do minuty.",
      "Harmonogram zawiera nieobsługiwane lub niekompletne dane i nie można go bezpiecznie edytować.",
      "Harmonogram uległ zmianie lub jest niedostępny. Anuluj i otwórz go ponownie.",
      "Żądanie nie powiodło się: {error}. Przed ponowieniem sprawdź harmonogramy zgłoszone przez pojazd.",
      "Toyota zaakceptowała żądanie, ale zastosowanie go przez pojazd nie jest gwarantowane. Zażądano odświeżenia; czujnik może zaktualizować się później. Sprawdź przed ponowieniem.",
      "Potwierdzenie Toyoty nie gwarantuje zastosowania zmiany przez pojazd. Po zaakceptowaniu żądania prosimy o odświeżenie; przed ponowieniem sprawdź harmonogramy.",
      "Nieznane",
      "Harmonogram {id}",
      "Wysyłanie żądania lub weryfikowanie urządzenia…",
      "Sprawdzanie, czy czujnik należy do skonfigurowanego urządzenia Toyota…",
      "Urządzenie czujnika zweryfikowane. Powiązanie jest sprawdzane przed każdym żądaniem.",
      "Nie można zapisać: czujnika brakuje w rejestrze encji lub nie ma urządzenia.",
      "Nie można zapisać: czujnik należy do innego urządzenia niż skonfigurowane device_id.",
      "Nie można zapisać: nie udało się zweryfikować urządzenia czujnika w rejestrze encji Home Assistant.",
      "Nie można zapisać: ustalenie urządzenia wymaga zarejestrowanego czujnika harmonogramów ładowania Toyota.",
      "Wybierz czujnik harmonogramów ładowania Toyota w edytorze karty.",
      "Czujnik harmonogramów ładowania",
      "Identyfikator urządzenia (opcjonalne nadpisanie YAML)",
      "Wczytywanie czujników harmonogramów ładowania Toyota…",
      "Sprawdzanie urządzenia wybranego czujnika…",
      "Urządzenie czujnika: {device}",
      "Nie znaleziono pasujących czujników harmonogramów Toyota.",
      "Nie udało się wczytać lub sprawdzić rejestrów Home Assistant: {error}",
      "Wybierz zarejestrowany czujnik harmonogramów Toyota z urządzeniem.",
      "Czujnik nie należy do skonfigurowanego device_id. Wyczyść wybór, aby wybrać inny pojazd.",
      "Ponów sprawdzanie rejestru",
    ],
    pt: [
      "Horários de carregamento",
      "Os horários de carregamento estão indisponíveis ou são desconhecidos.",
      "O atributo dos horários de carregamento está indisponível.",
      "Nenhum horário de carregamento reportado.",
      "Adicionar horário",
      "Editar",
      "Eliminar",
      "Ativado",
      "Desativado",
      "Só início",
      "Início e fim",
      "Hora de início",
      "Hora de fim",
      "Tipo de carregamento",
      "Dias da semana",
      "Guardar",
      "Cancelar",
      "Novo horário",
      "Editar horário",
      "Eliminar o horário {id}?",
      "Escolha pelo menos um dia e horas válidas com precisão de minuto.",
      "Este horário contém dados não suportados ou incompletos e não pode ser editado em segurança.",
      "O horário foi alterado ou já não está disponível. Cancele e volte a abri-lo.",
      "Pedido falhado: {error}. Verifique os horários reportados pelo veículo antes de tentar novamente.",
      "A Toyota aceitou o pedido, mas a aplicação no veículo não é garantida. Foi pedida uma atualização; o sensor pode demorar. Verifique antes de repetir.",
      "A confirmação da Toyota não garante a aplicação da alteração pelo veículo. Após a aceitação é pedida uma atualização; verifique os horários antes de repetir.",
      "Desconhecido",
      "Horário {id}",
      "A enviar pedido ou a verificar dispositivo…",
      "A verificar se o sensor pertence ao dispositivo Toyota configurado…",
      "Dispositivo do sensor verificado. A associação é verificada antes de cada pedido.",
      "Não é possível escrever: falta o sensor no registo de entidades ou não tem dispositivo.",
      "Não é possível escrever: o sensor pertence a um dispositivo diferente do device_id configurado.",
      "Não é possível escrever: não foi possível verificar o dispositivo no registo de entidades do Home Assistant.",
      "Não é possível escrever: é necessário um sensor Toyota de horários registado para inferir o dispositivo.",
      "Escolha um sensor Toyota de horários de carregamento no editor do cartão.",
      "Sensor de horários de carregamento",
      "ID do dispositivo (substituição YAML opcional)",
      "A carregar sensores Toyota de horários de carregamento…",
      "A verificar o dispositivo do sensor selecionado…",
      "Dispositivo do sensor: {device}",
      "Não foram encontrados sensores Toyota de horários correspondentes.",
      "Não foi possível carregar ou verificar os registos do Home Assistant: {error}",
      "Escolha um sensor Toyota de horários registado com um dispositivo.",
      "O sensor não pertence ao device_id configurado. Limpe a seleção para escolher outro veículo.",
      "Tentar novamente a consulta do registo",
    ],
    ro: [
      "Programe de încărcare",
      "Programele de încărcare nu sunt disponibile sau sunt necunoscute.",
      "Atributul programelor de încărcare nu este disponibil.",
      "Nu sunt raportate programe de încărcare.",
      "Adaugă program",
      "Editează",
      "Șterge",
      "Activat",
      "Dezactivat",
      "Doar început",
      "Început și sfârșit",
      "Ora de început",
      "Ora de sfârșit",
      "Tip de încărcare",
      "Zilele săptămânii",
      "Salvează",
      "Anulează",
      "Program nou",
      "Editează programul",
      "Ștergi programul {id}?",
      "Alege cel puțin o zi și ore valide cu precizie de minut.",
      "Programul conține date neacceptate sau incomplete și nu poate fi editat în siguranță.",
      "Programul s-a modificat sau nu mai este disponibil. Anulează și redeschide-l.",
      "Solicitarea a eșuat: {error}. Verifică programele raportate de vehicul înainte de a reîncerca.",
      "Toyota a acceptat solicitarea, dar aplicarea de către vehicul nu este garantată. S-a solicitat o actualizare; senzorul se poate actualiza mai târziu. Verifică înainte de reîncercare.",
      "Confirmarea Toyota nu garantează aplicarea modificării de către vehicul. După acceptare se solicită o actualizare; verifică programele înainte de reîncercare.",
      "Necunoscut",
      "Program {id}",
      "Se trimite solicitarea sau se verifică dispozitivul…",
      "Se verifică dacă senzorul aparține dispozitivului Toyota configurat…",
      "Dispozitivul senzorului a fost verificat. Asocierea este reverificată înaintea fiecărei solicitări.",
      "Nu se poate scrie: senzorul lipsește din registrul entităților sau nu are dispozitiv.",
      "Nu se poate scrie: senzorul aparține altui dispozitiv decât device_id configurat.",
      "Nu se poate scrie: dispozitivul senzorului nu a putut fi verificat în registrul Home Assistant.",
      "Nu se poate scrie: identificarea dispozitivului necesită un senzor Toyota de programe înregistrat.",
      "Alege un senzor Toyota de programe de încărcare în editorul cardului.",
      "Senzor programe de încărcare",
      "ID dispozitiv (suprascriere YAML opțională)",
      "Se încarcă senzorii Toyota de programe de încărcare…",
      "Se verifică dispozitivul senzorului selectat…",
      "Dispozitiv senzor: {device}",
      "Nu s-au găsit senzori Toyota de programe corespunzători.",
      "Registrele Home Assistant nu au putut fi încărcate sau verificate: {error}",
      "Alege un senzor Toyota de programe înregistrat cu un dispozitiv.",
      "Senzorul nu aparține device_id configurat. Șterge selecția pentru a alege alt vehicul.",
      "Reîncearcă interogarea registrului",
    ],
    sk: [
      "Plány nabíjania",
      "Plány nabíjania nie sú dostupné alebo ich stav nie je známy.",
      "Atribút plánov nabíjania nie je dostupný.",
      "Nie sú hlásené žiadne plány nabíjania.",
      "Pridať plán",
      "Upraviť",
      "Odstrániť",
      "Povolené",
      "Zakázané",
      "Iba začiatok",
      "Začiatok a koniec",
      "Čas začiatku",
      "Čas konca",
      "Typ nabíjania",
      "Dni v týždni",
      "Uložiť",
      "Zrušiť",
      "Nový plán",
      "Upraviť plán",
      "Odstrániť plán {id}?",
      "Vyberte aspoň jeden deň a platné časy s presnosťou na minúty.",
      "Plán obsahuje nepodporované alebo neúplné údaje a nemožno ho bezpečne upraviť.",
      "Plán sa zmenil alebo už nie je dostupný. Zrušte úpravy a znova ho otvorte.",
      "Požiadavka zlyhala: {error}. Pred opakovaním skontrolujte plány hlásené vozidlom.",
      "Toyota požiadavku prijala, ale použitie vo vozidle nie je zaručené. Bola vyžiadaná aktualizácia; senzor sa môže obnoviť neskôr. Pred opakovaním skontrolujte.",
      "Potvrdenie od Toyoty nezaručuje použitie zmeny vo vozidle. Po prijatí sa žiada aktualizácia; pred opakovaním skontrolujte hlásené plány.",
      "Neznáme",
      "Plán {id}",
      "Odosielanie požiadavky alebo overovanie zariadenia…",
      "Kontroluje sa, či senzor patrí ku nakonfigurovanému zariadeniu Toyota…",
      "Zariadenie senzora je overené. Priradenie sa kontroluje pred každou požiadavkou.",
      "Nedá sa zapisovať: senzor chýba v registri entít alebo nemá zariadenie.",
      "Nedá sa zapisovať: senzor patrí k inému zariadeniu než nakonfigurované device_id.",
      "Nedá sa zapisovať: zariadenie senzora sa nepodarilo overiť v registri Home Assistant.",
      "Nedá sa zapisovať: určenie zariadenia vyžaduje registrovaný senzor plánov nabíjania Toyota.",
      "V editore karty vyberte senzor plánov nabíjania Toyota.",
      "Senzor plánov nabíjania",
      "ID zariadenia (voliteľné prepísanie YAML)",
      "Načítavajú sa senzory plánov nabíjania Toyota…",
      "Kontroluje sa zariadenie vybraného senzora…",
      "Zariadenie senzora: {device}",
      "Nenašli sa zodpovedajúce senzory plánov nabíjania Toyota.",
      "Registre Home Assistant sa nepodarilo načítať alebo overiť: {error}",
      "Vyberte registrovaný senzor plánov nabíjania Toyota so zariadením.",
      "Senzor nepatrí ku nakonfigurovanému device_id. Vymažte výber a zvoľte iné vozidlo.",
      "Znova načítať register",
    ],
    sl: [
      "Urniki polnjenja",
      "Urniki polnjenja niso na voljo ali so neznani.",
      "Atribut urnikov polnjenja ni na voljo.",
      "Ni sporočenih urnikov polnjenja.",
      "Dodaj urnik",
      "Uredi",
      "Izbriši",
      "Omogočeno",
      "Onemogočeno",
      "Samo začetek",
      "Začetek in konec",
      "Čas začetka",
      "Čas konca",
      "Vrsta polnjenja",
      "Dnevi v tednu",
      "Shrani",
      "Prekliči",
      "Nov urnik",
      "Uredi urnik",
      "Izbrišem urnik {id}?",
      "Izberite vsaj en dan in veljavne čase z natančnostjo minute.",
      "Urnik vsebuje nepodprte ali nepopolne podatke in ga ni mogoče varno urejati.",
      "Urnik se je spremenil ali ni več na voljo. Prekličite in ga znova odprite.",
      "Zahteva ni uspela: {error}. Pred ponovnim poskusom preverite urnike vozila.",
      "Toyota je zahtevo sprejela, vendar uporaba v vozilu ni zagotovljena. Zahtevana je osvežitev; senzor se lahko posodobi pozneje. Preverite pred ponovitvijo.",
      "Potrditev Toyote ne zagotavlja uporabe spremembe v vozilu. Po sprejemu je zahtevana osvežitev; pred ponovitvijo preverite urnike.",
      "Neznano",
      "Urnik {id}",
      "Pošiljanje zahteve ali preverjanje naprave…",
      "Preverjanje, ali senzor pripada konfigurirani napravi Toyota…",
      "Naprava senzorja je preverjena. Povezava se preveri pred vsako zahtevo.",
      "Pisanje ni mogoče: senzor manjka v registru entitet ali nima naprave.",
      "Pisanje ni mogoče: senzor pripada drugi napravi kot konfigurirani device_id.",
      "Pisanje ni mogoče: naprave senzorja ni bilo mogoče preveriti v registru entitet Home Assistant.",
      "Pisanje ni mogoče: za določitev naprave je potreben registriran senzor urnikov polnjenja Toyota.",
      "V urejevalniku kartice izberite senzor urnikov polnjenja Toyota.",
      "Senzor urnikov polnjenja",
      "ID naprave (izbirna zamenjava YAML)",
      "Nalaganje senzorjev urnikov polnjenja Toyota…",
      "Preverjanje naprave izbranega senzorja…",
      "Naprava senzorja: {device}",
      "Ni ustreznih senzorjev urnikov polnjenja Toyota.",
      "Registrov Home Assistant ni bilo mogoče naložiti ali preveriti: {error}",
      "Izberite registriran senzor urnikov Toyota z napravo.",
      "Senzor ne pripada konfiguriranemu device_id. Počistite izbor za izbiro drugega vozila.",
      "Znova poskusi poiskati register",
    ],
    sv: [
      "Laddningsscheman",
      "Laddningsscheman är otillgängliga eller okända.",
      "Attributet för laddningsscheman är inte tillgängligt.",
      "Inga laddningsscheman rapporterade.",
      "Lägg till schema",
      "Redigera",
      "Ta bort",
      "Aktiverad",
      "Inaktiverad",
      "Endast start",
      "Start och slut",
      "Starttid",
      "Sluttid",
      "Laddningstyp",
      "Veckodagar",
      "Spara",
      "Avbryt",
      "Nytt schema",
      "Redigera schema",
      "Ta bort schema {id}?",
      "Välj minst en veckodag och giltiga tider med minutprecision.",
      "Schemat innehåller data som inte stöds eller är ofullständiga och kan inte redigeras säkert.",
      "Schemat har ändrats eller är inte längre tillgängligt. Avbryt och öppna det igen.",
      "Begäran misslyckades: {error}. Kontrollera bilens rapporterade scheman innan du försöker igen.",
      "Toyota godkände begäran, men bilen garanteras inte tillämpa den. En uppdatering har begärts; sensorn kan dröja. Kontrollera innan nytt försök.",
      "Toyotas bekräftelse garanterar inte att bilen tillämpar ändringen. Efter godkännande begärs en uppdatering; kontrollera scheman innan nytt försök.",
      "Okänd",
      "Schema {id}",
      "Skickar begäran eller verifierar enhet…",
      "Kontrollerar att sensorn tillhör den konfigurerade Toyota-enheten…",
      "Sensorns enhet verifierad. Kopplingen kontrolleras före varje begäran.",
      "Kan inte skriva: sensorn saknas i entitetsregistret eller saknar enhet.",
      "Kan inte skriva: sensorn tillhör en annan enhet än konfigurerat device_id.",
      "Kan inte skriva: sensorns enhet kunde inte verifieras i Home Assistants entitetsregister.",
      "Kan inte skriva: enhetsidentifiering kräver en registrerad Toyota-laddningsschema-sensor.",
      "Välj en Toyota-laddningsschema-sensor i kortredigeraren.",
      "Laddningsschemasensor",
      "Enhets-ID (valfri YAML-överskrivning)",
      "Läser in Toyota-laddningsschemasensorer…",
      "Kontrollerar den valda sensorns enhet…",
      "Sensorns enhet: {device}",
      "Inga matchande Toyota-laddningsschemasensorer hittades.",
      "Home Assistant-register kunde inte läsas in eller verifieras: {error}",
      "Välj en registrerad Toyota-laddningsschemasensor med en enhet.",
      "Sensorn tillhör inte konfigurerat device_id. Rensa valet för att välja ett annat fordon.",
      "Försök slå upp registret igen",
    ],
  };
  for (const [language, values] of Object.entries(ADDITIONAL_TEXT)) {
    if (
      values.length !== TEXT_KEYS.length ||
      values.some((value) => typeof value !== "string" || !value)
    )
      throw new Error(
        `Invalid ${language} charging schedule translation catalog`,
      );
    for (let index = 0; index < TEXT_KEYS.length; index++) {
      const placeholders = TEXT.en[TEXT_KEYS[index]].match(/\{[^}]+\}/g) || [];
      const translatedPlaceholders = values[index].match(/\{[^}]+\}/g) || [];
      if (placeholders.join() !== translatedPlaceholders.join())
        throw new Error(
          `Invalid placeholders in ${language} charging schedule translation`,
        );
    }
    TEXT[language] = Object.fromEntries(
      TEXT_KEYS.map((key, index) => [key, values[index]]),
    );
  }
  const PICKER_DESCRIPTIONS = {
    bg: "Управление на повтарящи се графици за зареждане на Toyota",
    ca: "Gestiona els horaris recurrents de càrrega de Toyota",
    cs: "Správa opakovaných plánů nabíjení Toyota",
    da: "Administrer tilbagevendende opladningsplaner for Toyota",
    de: "Wiederkehrende Toyota-Ladezeitpläne verwalten",
    el: "Διαχείριση επαναλαμβανόμενων προγραμμάτων φόρτισης Toyota",
    en: "Manage recurring Toyota charging schedules",
    es: "Gestiona los horarios recurrentes de carga de Toyota",
    et: "Toyota korduvate laadimisgraafikute haldamine",
    fi: "Hallitse Toyotan toistuvia latausaikatauluja",
    fr: "Gérer les horaires récurrents de recharge Toyota",
    ga: "Bainistigh sceidil athfhillteacha luchtaithe Toyota",
    hr: "Upravljajte ponavljajućim rasporedima punjenja za Toyotu",
    hu: "Ismétlődő Toyota töltési ütemezések kezelése",
    it: "Gestisci i programmi ricorrenti di ricarica Toyota",
    lt: "Tvarkykite pasikartojančius Toyota įkrovimo tvarkaraščius",
    lv: "Pārvaldiet atkārtotus Toyota uzlādes grafikus",
    nb: "Administrer gjentakende ladeplaner for Toyota",
    nl: "Beheer terugkerende Toyota-laadschema's",
    pl: "Zarządzaj cyklicznymi harmonogramami ładowania Toyoty",
    pt: "Gerir horários recorrentes de carregamento Toyota",
    ro: "Gestionează programele recurente de încărcare Toyota",
    sk: "Správa opakovaných plánov nabíjania Toyota",
    sl: "Upravljajte ponavljajoče se urnike polnjenja Toyota",
    sv: "Hantera återkommande laddningsscheman för Toyota",
  };
  for (const [language, catalog] of Object.entries(TEXT)) {
    if (!Object.hasOwn(PICKER_DESCRIPTIONS, language))
      throw new Error(
        `Missing ${language} charging schedule picker description`,
      );
    catalog.pickerName =
      language === "en"
        ? "Toyota charging schedules"
        : `Toyota ${catalog.title}`;
    catalog.pickerDescription = PICKER_DESCRIPTIONS[language];
  }
  const STYLE = `
    :host { display:block; color:var(--primary-text-color); }
    ha-card { padding:16px; }
    h2 { font-size:1.2em; margin:0 0 12px; }
    h3 { font-size:1em; margin:0 0 8px; }
    p { margin:8px 0; overflow-wrap:anywhere; }
    .note { color:var(--secondary-text-color); font-size:.9em; }
    .error { color:var(--error-color, #b00020); }
    .schedule { border-top:1px solid var(--divider-color, #888); padding:12px 0; }
    .create-action.with-divider { border-top:1px solid var(--divider-color, #888); padding-top:12px; }
    .actions { display:flex; flex-wrap:wrap; gap:8px; margin-top:8px; }
    button, input, select { font:inherit; color:var(--primary-text-color); }
    button, input[type=time], input[type=text], select { background:var(--card-background-color, var(--primary-background-color)); border:1px solid var(--divider-color, #888); border-radius:4px; padding:8px; }
    button { cursor:pointer; } button:disabled { opacity:.5; cursor:default; }
    button:focus-visible, input:focus-visible, select:focus-visible { outline:2px solid var(--primary-color); outline-offset:2px; }
    form { border-top:1px solid var(--divider-color, #888); margin-top:12px; padding-top:12px; }
    .schedule > form { border:0; margin:0; padding:0; }
    .field { display:flex; flex-direction:column; gap:4px; margin:10px 0; }
    fieldset { border:1px solid var(--divider-color, #888); margin:10px 0; }
    .weekdays { display:flex; flex-wrap:wrap; gap:8px 14px; }
    label { cursor:pointer; } .check { display:flex; align-items:center; gap:6px; }
    [hidden] { display:none !important; }
  `;

  function node(tag, text, className) {
    const el = document.createElement(tag);
    if (text !== undefined) el.textContent = String(text);
    if (className) el.className = className;
    return el;
  }
  function validTime(value) {
    return (
      typeof value === "string" &&
      /^(?:[01]\d|2[0-3]):[0-5]\d(?::00)?$/.test(value)
    );
  }
  function validId(id) {
    return Number.isSafeInteger(id) && id >= 0;
  }
  function editable(s) {
    return (
      s &&
      validId(s.id) &&
      typeof s.enabled === "boolean" &&
      (s.type === "startOnly" || s.type === "startEnd") &&
      validTime(s.start_time) &&
      (s.type === "startOnly" ? s.end_time == null : validTime(s.end_time)) &&
      Array.isArray(s.days) &&
      s.days.length > 0 &&
      s.days.every((day) => DAYS.includes(day)) &&
      new Set(s.days).size === s.days.length
    );
  }
  function signature(s) {
    return JSON.stringify([
      s.id,
      s.enabled,
      s.type,
      s.start_time,
      s.end_time,
      s.days,
    ]);
  }
  function chargingSensor(entry) {
    return (
      /^sensor\.[a-z0-9_]+$/.test(entry?.entity_id) &&
      entry.platform === "toyota" &&
      entry.translation_key === "charging_schedules" &&
      typeof entry.device_id === "string" &&
      !!entry.device_id.trim()
    );
  }
  function resolveLocale(hass) {
    const requested = hass?.locale?.language || hass?.language;
    const locale =
      typeof requested === "string" && requested.trim()
        ? requested.trim().replaceAll("_", "-")
        : "en";
    const normalized = locale.toLowerCase();
    const base = normalized.split("-")[0];
    const hasExactLocale = Object.hasOwn(TEXT, normalized);
    const hasBaseLocale = Object.hasOwn(TEXT, base);
    const language = hasExactLocale ? normalized : hasBaseLocale ? base : "en";
    return {
      language,
      formatLocale: !hasExactLocale && !hasBaseLocale ? "en" : locale,
    };
  }
  function translate(hass, key, params = {}) {
    const text = TEXT[resolveLocale(hass).language][key] ?? TEXT.en[key];
    if (text === undefined) throw new Error(`Unknown translation key: ${key}`);
    return text.replace(/\{([^}]+)\}/g, (placeholder, name) =>
      Object.hasOwn(params, name) ? String(params[name]) : placeholder,
    );
  }

  function isPickerPreview(element) {
    for (
      let current = element;
      current;
      current = current.getRootNode()?.host
    ) {
      if (current.closest("hui-card-picker")) return true;
    }
    return false;
  }

  class ToyotaChargingSchedulesCard extends HTMLElement {
    static getConfigElement() {
      return document.createElement("toyota-charging-schedules-card-editor");
    }
    static getStubConfig() {
      // Do not guess a vehicle in dashboards with multiple Toyota devices.
      return { type: "custom:toyota-charging-schedules-card" };
    }
    constructor() {
      super();
      this.attachShadow({ mode: "open" });
      this._busy = false;
      this._form = null;
      this._message = "";
      this._messageError = false;
      this._messagePoll = undefined;
      this._generation = 0;
      this._verificationSequence = 0;
      this._verification = "verifying";
    }
    connectedCallback() {
      this._render();
    }
    setConfig(config) {
      if (
        !config ||
        (config.entity !== undefined &&
          (typeof config.entity !== "string" ||
            !/^sensor\.[a-z0-9_]+$/.test(config.entity))) ||
        (config.device_id !== undefined &&
          (typeof config.device_id !== "string" || !config.device_id.trim()))
      ) {
        throw new Error(
          "entity must be a sensor entity ID; device_id must be a non-empty string if supplied",
        );
      }
      this._config = {
        entity: config.entity,
        device_id: config.device_id?.trim(),
      };
      this._resolvedDeviceId = undefined;
      this._inferredDeviceId = undefined;
      this._generation++;
      this._verification = "verifying";
      this._form = null;
      this._message = "";
      this._messagePoll = undefined;
      this._build();
      this._render();
      if (this._hass && this._config.entity) void this._verifyDevice();
    }
    set hass(hass) {
      const previousEntity = this._config && this._entity();
      const previousLanguage =
        this._hass?.locale?.language || this._hass?.language;
      this._hass = hass;
      if (!this._config) return;
      if (!this._card) this._build();
      const currentPoll = this._entity()?.attributes?.last_successful_fetch;
      if (
        this._message &&
        !this._messageError &&
        currentPoll != null &&
        currentPoll !== this._messagePoll
      ) {
        this._message = "";
        this._messagePoll = undefined;
      }
      if (this._config.entity && !previousEntity && !this._verificationStarted)
        void this._verifyDevice();
      if (
        previousEntity === this._entity() &&
        previousLanguage === (hass?.locale?.language || hass?.language)
      )
        return;
      this._render();
    }
    getCardSize() {
      return 4;
    }
    _t(key, params = {}) {
      return translate(this._hass, key, params);
    }
    _weekdays() {
      const { language, formatLocale } = resolveLocale(this._hass);
      let formatter;
      try {
        formatter = new Intl.DateTimeFormat(formatLocale, {
          weekday: "short",
          timeZone: "UTC",
        });
      } catch (error) {
        if (!(error instanceof RangeError)) throw error;
        formatter = new Intl.DateTimeFormat(language, {
          weekday: "short",
          timeZone: "UTC",
        });
      }
      return DAYS.map((_, i) =>
        formatter.format(new Date(Date.UTC(2024, 0, 1 + i))),
      );
    }
    _entity() {
      return this._hass?.states?.[this._config.entity];
    }
    _schedules() {
      const entity = this._entity();
      if (
        !entity ||
        entity.state === "unavailable" ||
        entity.state === "unknown"
      )
        return null;
      return Array.isArray(entity.attributes?.schedules)
        ? entity.attributes.schedules
        : null;
    }
    _button(label, handler) {
      const button = node("button", label);
      button.type = "button";
      button.addEventListener("click", handler);
      return button;
    }
    _build() {
      this.shadowRoot.replaceChildren();
      const style = node("style", STYLE);
      this._card = node("ha-card");
      this._heading = node("h2");
      this._status = node("p");
      this._status.setAttribute("role", "status");
      this._list = node("div");
      this._create = this._button("", () => this._openForm());
      this._createRow = node("div", undefined, "create-action");
      this._createRow.append(this._create);
      this._formContainer = node("div");
      this._messageNode = node("p");
      this._messageNode.setAttribute("role", "status");
      this._verificationNode = node("p");
      this._verificationNode.setAttribute("role", "status");
      this._card.append(
        this._heading,
        this._status,
        this._list,
        this._createRow,
        this._formContainer,
        this._messageNode,
        this._verificationNode,
      );
      this.shadowRoot.append(style, this._card);
    }
    async _verifyDevice() {
      const generation = this._generation;
      const sequence = ++this._verificationSequence;
      const config = this._config;
      if (!config.entity) return false;
      const expectedDevice = config.device_id || this._inferredDeviceId;
      this._verificationStarted = true;
      this._resolvedDeviceId = undefined;
      this._verification = "verifying";
      this._render();
      let result;
      let deviceId;
      try {
        const entry = await this._hass.callWS({
          type: "config/entity_registry/get",
          entity_id: config.entity,
        });
        if (!entry || !entry.device_id) result = "registryMissing";
        else if (expectedDevice && entry.device_id !== expectedDevice)
          result = "registryMismatch";
        else if (
          !config.device_id &&
          (!chargingSensor(entry) || entry.entity_id !== config.entity)
        )
          result = "registryUnsupported";
        else result = "verified";
        if (result === "verified") deviceId = entry.device_id;
      } catch (_) {
        result = "registryError";
      }
      if (
        generation !== this._generation ||
        sequence !== this._verificationSequence
      )
        return false;
      this._verification = result;
      this._resolvedDeviceId = deviceId;
      if (deviceId && !config.device_id) this._inferredDeviceId = deviceId;
      this._render();
      return result === "verified";
    }
    _render() {
      if (!this._card) return;
      // The picker does not pass a preview flag to custom cards.
      const pickerPreview = !this._config.entity && isPickerPreview(this);
      this._createRow.hidden = pickerPreview;
      this._heading.textContent = this._t("title");
      if (pickerPreview) {
        this._status.textContent = "";
        this._messageNode.textContent = "";
        this._verificationNode.textContent = "";
        const sample = node("section", undefined, "schedule");
        sample.append(
          node("h3", this._t("schedule", { id: 1 })),
          node(
            "p",
            `${this._t("enabled")} · ${this._t("startEnd")} · 22:00 – 06:00`,
          ),
          node("p", this._weekdays().slice(0, 5).join(", ")),
        );
        this._list.replaceChildren(sample);
        return;
      }
      const entity = this._entity();
      const schedules = this._schedules();
      this._status.textContent = !this._config.entity
        ? this._t("chooseSensor")
        : !entity ||
            entity.state === "unknown" ||
            entity.state === "unavailable"
          ? this._t("unavailable")
          : schedules === null
            ? this._t("missing")
            : schedules.length === 0
              ? this._t("empty")
              : "";
      const editing = this._form && this._form.id !== undefined;
      if (editing && !this._form.inline) {
        this._form.before = node("div");
        this._form.inline = node("section", undefined, "schedule");
        this._form.inline.append(this._form.form);
        this._form.after = node("div");
        this._list.replaceChildren(
          this._form.before,
          this._form.inline,
          this._form.after,
        );
      } else if (!editing) {
        this._list.replaceChildren();
      }
      const before = [];
      const after = [];
      const selectedIndex = editing
        ? (schedules || []).findIndex((s) => s?.id === this._form.id)
        : -1;
      if (editing && selectedIndex >= 0) this._form.index = selectedIndex;
      const editIndex =
        selectedIndex >= 0 ? selectedIndex : (this._form?.index ?? 0);
      const labels = this._weekdays();
      for (const [index, s] of (schedules || []).entries()) {
        if (editing && index === selectedIndex) continue;
        const item = node("section", undefined, "schedule");
        const id = s && validId(s.id) ? s.id : this._t("unknown");
        item.append(node("h3", this._t("schedule", { id })));
        const state =
          typeof s?.enabled === "boolean"
            ? this._t(s.enabled ? "enabled" : "disabled")
            : this._t("unknown");
        const type =
          s?.type === "startOnly" || s?.type === "startEnd"
            ? this._t(s.type)
            : this._t("unknown");
        const times = `${s?.start_time ?? this._t("unknown")}${s?.end_time != null ? ` – ${s.end_time}` : ""}`;
        const days = Array.isArray(s?.days)
          ? s.days
              .map((day) =>
                DAYS.includes(day) ? labels[DAYS.indexOf(day)] : String(day),
              )
              .join(", ")
          : this._t("unknown");
        item.append(
          node("p", `${state} · ${type} · ${times}`),
          node("p", days),
        );
        const actions = node("div", undefined, "actions");
        const edit = this._button(this._t("edit"), () => this._openForm(s));
        edit.setAttribute(
          "aria-label",
          `${this._t("edit")} — ${this._t("schedule", { id })}`,
        );
        edit.disabled = this._busy || !!this._form || !editable(s);
        if (!editable(s))
          item.append(node("p", this._t("unsupported"), "note"));
        const remove = this._button(this._t("remove"), () =>
          this._delete(s.id),
        );
        remove.setAttribute(
          "aria-label",
          `${this._t("remove")} — ${this._t("schedule", { id })}`,
        );
        remove.disabled = this._busy || !!this._form || !validId(s?.id);
        actions.append(edit, remove);
        item.append(actions);
        if (!editing) this._list.append(item);
        else if (index < editIndex) before.push(item);
        else after.push(item);
      }
      if (editing) {
        this._form.before.replaceChildren(...before);
        this._form.after.replaceChildren(...after);
      }
      this._createRow.className =
        schedules?.length || editing
          ? "create-action with-divider"
          : "create-action";
      this._create.textContent = this._t("create");
      this._create.disabled = this._busy || !!this._form || schedules === null;
      this._messageNode.textContent = this._busy
        ? this._t("saving")
        : this._message;
      this._messageNode.className =
        this._messageError && !this._busy ? "error" : "";
      this._verificationNode.textContent =
        this._config.entity && this._verification.startsWith("registry")
          ? this._t(this._verification)
          : "";
      this._verificationNode.className = this._verification.startsWith(
        "registry",
      )
        ? "error"
        : "note";
      if (this._form) {
        const stale =
          editing &&
          schedules !== null &&
          (selectedIndex < 0 ||
            signature(schedules[selectedIndex]) !== this._form.signature);
        this._form.stale.textContent = stale ? this._t("stale") : "";
        for (const control of this._form.controls)
          control.disabled = this._busy || schedules === null;
        this._form.save.disabled = this._busy || schedules === null || stale;
        this._form.cancel.disabled = this._busy;
      }
    }
    _openForm(schedule) {
      if (
        this._busy ||
        this._form ||
        this._schedules() === null ||
        (schedule && !editable(schedule))
      )
        return;
      this._message = "";
      this._messageError = false;
      this._messagePoll = undefined;
      const form = node("form");
      form.noValidate = true;
      form.append(
        node(
          "h3",
          schedule
            ? `${this._t("editTitle")} — ${this._t("schedule", { id: schedule.id })}`
            : this._t("createTitle"),
        ),
      );
      const stale = node("p", "", "error");
      stale.setAttribute("role", "status");
      form.append(stale);
      const controls = [];
      const enabled = node("input");
      enabled.type = "checkbox";
      enabled.checked = schedule ? schedule.enabled : true;
      controls.push(enabled);
      const enabledLabel = node("label", undefined, "check");
      enabledLabel.append(enabled, document.createTextNode(this._t("enabled")));
      form.append(enabledLabel);
      const field = (labelText, control) => {
        const label = node("label", undefined, "field");
        label.append(node("span", labelText), control);
        form.append(label);
        controls.push(control);
        return label;
      };
      const type = node("select");
      for (const value of ["startOnly", "startEnd"]) {
        const option = node("option", this._t(value));
        option.value = value;
        type.append(option);
      }
      type.value = schedule?.type || "startOnly";
      field(this._t("type"), type);
      const start = node("input");
      start.type = "time";
      start.step = "60";
      start.required = true;
      start.value = schedule?.start_time?.slice(0, 5) || "";
      field(this._t("start"), start);
      const end = node("input");
      end.type = "time";
      end.step = "60";
      end.value = schedule?.end_time?.slice(0, 5) || "";
      const endLabel = field(this._t("end"), end);
      const updateEnd = () => {
        endLabel.hidden = type.value !== "startEnd";
        end.required = !endLabel.hidden;
      };
      type.addEventListener("change", updateEnd);
      updateEnd();
      const fieldset = node("fieldset");
      fieldset.append(node("legend", this._t("days")));
      const daysContainer = node("div", undefined, "weekdays");
      const labels = this._weekdays();
      const days = DAYS.map((day, i) => {
        const checkbox = node("input");
        checkbox.type = "checkbox";
        checkbox.checked = schedule?.days.includes(day) || false;
        const label = node("label", undefined, "check");
        label.append(checkbox, document.createTextNode(labels[i]));
        daysContainer.append(label);
        controls.push(checkbox);
        return checkbox;
      });
      fieldset.append(daysContainer);
      form.append(fieldset);
      const error = node("p", "", "error");
      error.setAttribute("role", "alert");
      form.append(error);
      const actions = node("div", undefined, "actions");
      const save = node("button", this._t("save"));
      save.type = "submit";
      controls.push(save);
      const cancel = this._button(this._t("cancel"), () => {
        if (!this._busy) {
          this._form = null;
          this._formContainer.replaceChildren();
          this._render();
        }
      });
      actions.append(save, cancel);
      form.append(actions);
      this._form = {
        form,
        controls,
        cancel,
        save,
        stale,
        enabled,
        type,
        start,
        end,
        days,
        error,
        id: schedule?.id,
        index: schedule
          ? this._schedules().findIndex((item) => item?.id === schedule.id)
          : undefined,
        signature: schedule ? signature(schedule) : null,
      };
      form.addEventListener("submit", (event) => {
        event.preventDefault();
        this._submit();
      });
      if (!schedule) this._formContainer.replaceChildren(form);
      this._render();
    }
    async _submit() {
      const f = this._form;
      if (!f || this._busy || this._schedules() === null) return;
      const days = DAYS.filter((_, i) => f.days[i].checked);
      if (
        !days.length ||
        !validTime(f.start.value) ||
        !["startOnly", "startEnd"].includes(f.type.value) ||
        (f.type.value === "startEnd" && !validTime(f.end.value))
      ) {
        f.error.textContent = this._t("invalid");
        return;
      }
      if (f.id !== undefined) {
        const current = this._schedules().find((s) => s?.id === f.id);
        if (!current || signature(current) !== f.signature) {
          f.error.textContent = this._t("stale");
          return;
        }
      }
      const data = {
        device_id: this._config.device_id,
        enabled: f.enabled.checked,
        charge_type: f.type.value,
        days,
        start_time: f.start.value,
      };
      if (f.type.value === "startEnd") data.end_time = f.end.value;
      if (f.id !== undefined) data.schedule_id = f.id;
      await this._send(
        f.id === undefined
          ? "create_charging_schedule"
          : "update_charging_schedule",
        data,
        true,
        f.signature,
      );
    }
    async _delete(id) {
      if (
        this._busy ||
        this._form ||
        !validId(id) ||
        this._schedules() === null
      )
        return;
      const current = this._schedules().find((s) => s?.id === id);
      if (!current) return;
      const expected = signature(current);
      if (!window.confirm(this._t("confirm", { id }))) return;
      await this._send(
        "delete_charging_schedule",
        { device_id: this._config.device_id, schedule_id: id },
        false,
        expected,
      );
    }
    async _send(service, data, closeForm, expected) {
      if (this._busy) return;
      const generation = this._generation;
      this._busy = true;
      this._message = "";
      this._messageError = false;
      this._render();
      try {
        const verified = await this._verifyDevice();
        if (!verified || generation !== this._generation) return;
        const schedules = this._schedules();
        const current = schedules?.find((s) => s?.id === data.schedule_id);
        if (
          !schedules ||
          (expected && (!current || signature(current) !== expected))
        ) {
          this._message = this._t("stale");
          this._messageError = true;
          return;
        }
        const previousPoll = this._entity()?.attributes?.last_successful_fetch;
        await this._hass.callService("toyota", service, {
          ...data,
          device_id: this._resolvedDeviceId,
        });
        if (generation !== this._generation) return;
        if (closeForm) {
          this._form = null;
          this._formContainer.replaceChildren();
        }
        const currentPoll = this._entity()?.attributes?.last_successful_fetch;
        if (currentPoll == null || currentPoll === previousPoll) {
          this._message = this._t("success");
          this._messagePoll = currentPoll;
        }
      } catch (error) {
        if (generation !== this._generation) return;
        const detail =
          error?.message ||
          (typeof error === "string" ? error : this._t("unknown"));
        this._message = this._t("failed", { error: detail });
        this._messageError = true;
      } finally {
        this._busy = false;
        this._render();
      }
    }
  }
  class ToyotaChargingSchedulesCardEditor extends HTMLElement {
    constructor() {
      super();
      this.attachShadow({ mode: "open" });
      this._config = {};
      this._sequence = 0;
      this._registrySequence = 0;
      this._entries = null;
      this._devices = null;
      this._statusKey = "chooseSensor";
      this._statusParams = {};
      this._picker = node("ha-entity-picker");
      this._picker.includeDomains = ["sensor"];
      this._picker.allowCustomEntity = false;
      this._picker.addEventListener("value-changed", (event) => {
        event.stopPropagation();
        if (event.detail?.value === this._config.entity) return;
        void this._select(event.detail?.value || "");
      });
      this._device = node("input");
      this._device.type = "text";
      this._device.addEventListener("change", () => {
        const config = { ...this._config };
        const device = this._device.value.trim();
        if (device) config.device_id = device;
        else delete config.device_id;
        this._sequence++;
        this._config = config;
        this._emit();
        void this._checkSelection();
      });
      this._deviceLabel = node("span");
      const label = node("label", undefined, "field");
      label.append(this._deviceLabel, this._device);
      this._status = node("p");
      this._status.setAttribute("aria-live", "polite");
      this._retry = node("button");
      this._retry.type = "button";
      this._retry.addEventListener("click", () => {
        if (!this._hass || this._loading) return;
        this._sequence++;
        void this._loadRegistry();
      });
      this.shadowRoot.append(
        node("style", STYLE),
        this._picker,
        label,
        this._status,
        this._retry,
      );
    }
    setConfig(config) {
      const next = { ...config };
      const changed =
        next.entity !== this._config.entity ||
        next.device_id !== this._config.device_id;
      this._config = next;
      if (changed) {
        this._sequence++;
        if (this._entries) void this._checkSelection();
      }
      this._render();
    }
    set hass(hass) {
      const connectionChanged =
        this._hass && this._hass.connection !== hass.connection;
      this._hass = hass;
      if (connectionChanged) {
        this._registrySequence++;
        this._sequence++;
        this._entries = null;
        this._devices = null;
        this._loading = false;
        this._registryFailed = false;
      }
      this._render();
      if (!this._entries && !this._loading && !this._registryFailed)
        void this._loadRegistry();
    }
    _eligible(entry) {
      const device = this._devices?.find((d) => d.id === entry?.device_id);
      return !!(
        chargingSensor(entry) &&
        !entry.disabled_by &&
        device &&
        (!entry.config_entry_id ||
          device.config_entries?.includes(entry.config_entry_id)) &&
        (!this._config.device_id || entry.device_id === this._config.device_id)
      );
    }
    _show(key, params = {}) {
      this._statusKey = key;
      this._statusParams = params;
      this._render();
    }
    _render() {
      const allowed = new Set(
        (this._entries || [])
          .filter((e) => this._eligible(e))
          .map((e) => e.entity_id),
      );
      // HA memoizes picker results by filter identity, not captured registry data.
      this._picker.entityFilter = (state) => allowed.has(state.entity_id);
      this._picker.hass = this._hass;
      this._picker.label = translate(this._hass, "sensorLabel");
      this._picker.value = this._config.entity || "";
      this._picker.disabled = !this._entries || this._loading;
      const deviceValue = this._config.device_id || "";
      if (deviceValue !== this._lastDeviceValue) {
        this._device.value = deviceValue;
        this._lastDeviceValue = deviceValue;
      }
      this._deviceLabel.textContent = translate(this._hass, "deviceLabel");
      this._status.textContent = translate(
        this._hass,
        this._statusKey,
        this._statusParams,
      );
      const error = ["editorError", "editorInvalid", "editorMismatch"].includes(
        this._statusKey,
      );
      this._status.className = error ? "error" : "note";
      this._status.setAttribute("role", error ? "alert" : "status");
      this._retry.textContent = translate(this._hass, "editorRetry");
      this._retry.hidden = !error;
      this._retry.disabled = this._loading || !this._hass;
    }
    _emit() {
      this.dispatchEvent(
        new CustomEvent("config-changed", {
          detail: { config: { ...this._config } },
          bubbles: true,
          composed: true,
        }),
      );
    }
    async _loadRegistry() {
      const sequence = ++this._registrySequence;
      this._loading = true;
      this._registryFailed = false;
      this._entries = null;
      this._devices = null;
      this._show("editorLoading");
      try {
        const [entries, devices] = await Promise.all([
          this._hass.callWS({ type: "config/entity_registry/list" }),
          this._hass.callWS({ type: "config/device_registry/list" }),
        ]);
        if (sequence !== this._registrySequence) return;
        if (!Array.isArray(entries) || !Array.isArray(devices))
          throw new Error("Invalid registry response");
        this._entries = entries;
        this._devices = devices;
        this._loading = false;
        await this._checkSelection();
      } catch (error) {
        if (sequence !== this._registrySequence) return;
        this._loading = false;
        this._registryFailed = true;
        this._show("editorError", { error: error?.message || String(error) });
      }
    }
    async _select(entity) {
      const config = { ...this._config };
      if (entity) config.entity = entity;
      else {
        delete config.entity;
        delete config.device_id;
      }
      this._sequence++;
      this._config = config;
      this._emit();
      await this._checkSelection();
    }
    async _checkSelection() {
      const sequence = ++this._sequence;
      const config = this._config;
      if (!config.entity) {
        this._show(
          this._entries && !this._entries.some((e) => this._eligible(e))
            ? "editorEmpty"
            : "chooseSensor",
        );
        return;
      }
      if (!this._entries) return;
      this._show("editorVerifying");
      try {
        const entry = await this._hass.callWS({
          type: "config/entity_registry/get",
          entity_id: config.entity,
        });
        if (sequence !== this._sequence) return;
        if (
          chargingSensor(entry) &&
          config.device_id &&
          entry.device_id !== config.device_id
        ) {
          this._show("editorMismatch");
          return;
        }
        if (entry?.entity_id !== config.entity || !this._eligible(entry)) {
          this._show("editorInvalid");
          return;
        }
        if (!config.device_id) {
          this._config = { ...this._config, device_id: entry.device_id };
          this._emit();
          if (sequence !== this._sequence) return;
        }
        this._show("editorReady", { device: entry.device_id });
      } catch (error) {
        if (sequence !== this._sequence) return;
        this._show("editorError", { error: error?.message || String(error) });
      }
    }
  }
  if (!customElements.get("toyota-charging-schedules-card-editor"))
    customElements.define(
      "toyota-charging-schedules-card-editor",
      ToyotaChargingSchedulesCardEditor,
    );
  if (!customElements.get("toyota-charging-schedules-card"))
    customElements.define(
      "toyota-charging-schedules-card",
      ToyotaChargingSchedulesCard,
    );
  window.customCards = window.customCards || [];
  if (
    !window.customCards.some(
      (card) => card.type === "toyota-charging-schedules-card",
    )
  ) {
    window.customCards.push({
      type: "toyota-charging-schedules-card",
      // HA's picker reads these before creating a card or passing it hass.
      // It snapshots the strings in _loadCards; an open picker is not reactive.
      get name() {
        return translate(
          document.querySelector("home-assistant")?.hass,
          "pickerName",
        );
      },
      get description() {
        return translate(
          document.querySelector("home-assistant")?.hass,
          "pickerDescription",
        );
      },
      preview: true,
    });
  }
})();

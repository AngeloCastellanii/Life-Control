// Una línea por texto: español|inglés|italiano
const RAW = `
Crear|Create|Crea
Nueva tarea en inbox|New inbox task|Nuova attività in inbox
Nueva tarea|New task|Nuova attività
Nueva transacción|New transaction|Nuova transazione
Nuevo artículo|New item|Nuovo articolo
Nueva nota|New note|Nuova nota
Nuevo hábito|New habit|Nuova abitudine
Nueva meta|New goal|Nuovo obiettivo
Enfoque|Focus|Focus
Salir|Exit|Esci
Ahora|Now|Adesso
Nada pendiente.|Nothing pending.|Niente in sospeso.
Activar modo enfoque|Turn on focus mode|Attiva la modalità focus
Salir del modo enfoque|Exit focus mode|Esci dalla modalità focus
Quedan|Left|Restano
Empieza en|Starts in|Inizia tra
Hoy|Today|Oggi
Hábitos de hoy|Today's habits|Abitudini di oggi
{0} de {1}|{0} of {1}|{0} di {1}
Hoy no toca ningún hábito.|No habits due today.|Oggi nessuna abitudine.
Marcar {0}|Check {0}|Segna {0}
Completar {0}|Complete {0}|Completa {0}
¿Cómo te llamas?|What's your name?|Come ti chiami?
Omitir|Skip|Salta
Atrás|Back|Indietro
Siguiente|Next|Avanti
Comenzar|Get started|Inizia
Tu nombre|Your name|Il tuo nome
Claro|Light|Chiaro
Oscuro|Dark|Scuro
Rosa|Pink|Rosa
Morado|Purple|Viola
Verde|Green|Verde
Obsidiana|Obsidian|Ossidiana
Tu día, en un solo lugar|Your day, in one place|La tua giornata, in un solo posto
Estilo|Style|Stile
Elige un tema|Pick a theme|Scegli un tema
Inicio|Home|Home
Dashboard|Dashboard|Dashboard
Tiempo|Time|Tempo
Planificador|Planner|Agenda
Dinero|Money|Denaro
Finanzas|Finances|Finanze
Compras|Shopping|Spesa
Notas|Notes|Note
Notas y listas|Notes and lists|Note e liste
Constancia|Consistency|Costanza
Hábitos|Habits|Abitudini
Metas|Goals|Obiettivi
Vision Board|Vision Board|Vision Board
Ajustes|Settings|Impostazioni
Perfil|Profile|Profilo
Asignar|Assign|Assegna
Elegir bloque|Choose block|Scegli blocco
Asignar al bloque|Assign to block|Assegna al blocco
Editar tarea|Edit task|Modifica attività
Eliminar tarea|Delete task|Elimina attività
Sacar del bloque|Remove from block|Togli dal blocco
Sacar al inbox|Move to inbox|Sposta in inbox
Sin bloques|No blocks|Nessun blocco
Alta|High|Alta
Media|Medium|Media
Baja|Low|Bassa
Tema|Theme|Tema
Idioma|Language|Lingua
Elegir tema|Choose theme|Scegli il tema
Tareas|Tasks|Attività
Sin tareas en este bloque.|No tasks in this block.|Nessuna attività in questo blocco.
Editar bloque|Edit block|Modifica blocco
Eliminar bloque|Delete block|Elimina blocco
Flexible|Flexible|Flessibile
Fijo|Fixed|Fisso
Fija|Fixed|Fisso
{0} libres|{0} free|Liberi: {0}
Bloque bloqueado — no admite tareas.|Locked block — no tasks allowed.|Blocco chiuso — non accetta attività.
Nombre|Name|Nome
Inicia|Starts|Inizio
Termina|Ends|Fine
Duración|Duration|Durata
Regla|Rule|Regola
La hora de término debe ser posterior a la de inicio.|The end time must be after the start time.|L'ora di fine deve essere successiva all'inizio.
La hora de término debe ser posterior a la de inicio (mín. 15 min).|The end time must be after the start time (at least 15 min).|L'ora di fine deve essere successiva all'inizio (min. 15 min).
Trabajo, clases…|Work, classes…|Lavoro, lezioni…
Cancelar|Cancel|Annulla
Guardar cambios|Save changes|Salva modifiche
Guardar y Cerrar|Save and close|Salva e chiudi
Guardar|Save|Salva
No se encontró el bloque.|Block not found.|Blocco non trovato.
Hora de término inválida|Invalid end time|Ora di fine non valida
Servicio de bloques no disponible. Recarga la página.|Blocks service unavailable. Reload the page.|Servizio blocchi non disponibile. Ricarica la pagina.
Ingresa un nombre para el bloque.|Enter a name for the block.|Inserisci un nome per il blocco.
No se pudo guardar el bloque. Revisa los datos e intenta de nuevo.|Couldn't save the block. Check the data and try again.|Impossibile salvare il blocco. Controlla i dati e riprova.
Error al guardar. Intenta de nuevo.|Error while saving. Try again.|Errore durante il salvataggio. Riprova.
Error al guardar.|Error while saving.|Errore durante il salvataggio.
No se pudo guardar.|Couldn't save.|Impossibile salvare.
Cantidad (USD)|Amount (USD)|Importo (USD)
Fecha|Date|Data
Método de pago|Payment method|Metodo di pagamento
Elegir|Choose|Scegli
Nota|Note|Nota
Qué pagaste o recibiste|What you paid or received|Cosa hai pagato o ricevuto
Detalle opcional|Optional detail|Dettaglio facoltativo
Suma esta cantidad al método ahora.|Adds this amount to the method now.|Aggiunge subito l'importo al metodo.
Resta esta cantidad del método ahora.|Subtracts this amount from the method now.|Sottrae subito l'importo dal metodo.
Sueldo, transferencia…|Salary, transfer…|Stipendio, bonifico…
Supermercado, alquiler…|Groceries, rent…|Supermercato, affitto…
Sin métodos|No methods|Nessun metodo
Registrar|Add|Registra
Descontar|Deduct|Scala
Finanzas no está disponible. Recarga la página.|Finances is unavailable. Reload the page.|Finanze non disponibile. Ricarica la pagina.
Escribe el nombre de lo que pagaste o recibiste.|Enter what you paid or received.|Scrivi cosa hai pagato o ricevuto.
Escribe una cantidad mayor a 0.|Enter an amount greater than 0.|Inserisci un importo maggiore di 0.
Elige la fecha.|Choose the date.|Scegli la data.
Elige un método de pago.|Choose a payment method.|Scegli un metodo di pagamento.
No se pudo guardar. Revisa los datos.|Couldn't save. Check the data.|Impossibile salvare. Controlla i dati.
Color|Color|Colore
Presupuesto / mes|Budget / month|Budget / mese
Universidad…|University…|Università…
No se encontró el dominio.|Area not found.|Area non trovata.
Servicio de dominios no disponible. Recarga la página.|Areas service unavailable. Reload the page.|Servizio aree non disponibile. Ricarica la pagina.
Ingresa un nombre para el dominio.|Enter a name for the area.|Inserisci un nome per l'area.
No se pudo guardar el dominio.|Couldn't save the area.|Impossibile salvare l'area.
Tasa no disponible.|Rate unavailable.|Tasso non disponibile.
Tipo|Type|Tipo
Monto|Amount|Importo
Método|Method|Metodo
Vencimiento|Due date|Scadenza
Estado|Status|Stato
Cierre|Closed|Chiusura
Creada|Created|Creata
Editar|Edit|Modifica
Egreso / por pagar|Expense / to pay|Uscita / da pagare
Ingreso / por cobrar|Income / to collect|Entrata / da incassare
Editar transacción|Edit transaction|Modifica transazione
Transacción no encontrada|Transaction not found|Transazione non trovata
Pagada|Paid|Pagata
Cobrada|Collected|Incassata
Pendiente|Pending|In sospeso
Pagado|Paid|Pagato
Cobrado|Collected|Incassato
Marcar como pendiente de pago|Mark as unpaid|Segna come da pagare
Marcar como pendiente de cobro|Mark as not collected|Segna come da incassare
Marcar como pagada|Mark as paid|Segna come pagata
Marcar como cobrada|Mark as collected|Segna come incassata
Por pagar|To pay|Da pagare
Por cobrar|To collect|Da incassare
Qué|What|Cosa
Monto (USD)|Amount (USD)|Importo (USD)
Dominio|Area|Area
Ninguno|None|Nessuna
Alquiler, cliente…|Rent, client…|Affitto, cliente…
Selecciona un método|Select a method|Seleziona un metodo
Sin dominio|No area|Senza area
No se encontró la transacción.|Transaction not found.|Transazione non trovata.
Servicio de finanzas no disponible. Recarga la página.|Finance service unavailable. Reload the page.|Servizio finanze non disponibile. Ricarica la pagina.
Ingresa una descripción.|Enter a description.|Inserisci una descrizione.
Ingresa un monto válido mayor a 0.|Enter a valid amount greater than 0.|Inserisci un importo valido maggiore di 0.
Elige un método de pago. Si no tienes, añade uno en Finanzas.|Choose a payment method. If you have none, add one in Finances.|Scegli un metodo di pagamento. Se non ne hai, aggiungilo in Finanze.
No se pudo guardar la transacción. Intenta de nuevo.|Couldn't save the transaction. Try again.|Impossibile salvare la transazione. Riprova.
Hábito|Habit|Abitudine
Para qué|Why|Perché
Cuándo|When|Quando
Todos los días|Every day|Tutti i giorni
Lunes a viernes|Monday to Friday|Da lunedì a venerdì
Días concretos|Specific days|Giorni specifici
X veces por semana|X times a week|X volte a settimana
Días|Days|Giorni
Veces / semana|Times / week|Volte / settimana
Aviso|Reminder|Promemoria
No se encontró el hábito.|Habit not found.|Abitudine non trovata.
Servicio de hábitos no disponible. Recarga la página.|Habits service unavailable. Reload the page.|Servizio abitudini non disponibile. Ricarica la pagina.
Escribe un nombre.|Enter a name.|Scrivi un nome.
No se pudo guardar el hábito.|Couldn't save the habit.|Impossibile salvare l'abitudine.
Título|Title|Titolo
Texto|Text|Testo
Lista|List|Lista
Ítems|Items|Voci
Añadir|Add|Aggiungi
Fijar|Pin|Fissa
Idea…|Idea…|Idea…
Escribe…|Write…|Scrivi…
Añadir o pegar…|Add or paste…|Aggiungi o incolla…
Quitar ítem|Remove item|Rimuovi voce
No se encontró la nota.|Note not found.|Nota non trovata.
Servicio de notas no disponible. Recarga la página.|Notes service unavailable. Reload the page.|Servizio note non disponibile. Ricarica la pagina.
Añade un título o al menos un ítem.|Add a title or at least one item.|Aggiungi un titolo o almeno una voce.
Escribe un título o contenido.|Write a title or content.|Scrivi un titolo o un contenuto.
No se pudo guardar la nota.|Couldn't save the note.|Impossibile salvare la nota.
Saldo (USD)|Balance (USD)|Saldo (USD)
Fondo para repartir|Pool to distribute|Fondo da ripartire
Opcional. Si lo marcas, al crear otros métodos el saldo puede salir primero de este.|Optional. If marked, new methods can take their balance from this one first.|Facoltativo. Se attivo, i nuovi metodi possono prelevare il saldo da questo.
Zelle, efectivo…|Zelle, cash…|Zelle, contanti…
Añadir método|Add method|Aggiungi metodo
No se encontró el método.|Method not found.|Metodo non trovato.
Servicio no disponible.|Service unavailable.|Servizio non disponibile.
Ingresa un nombre.|Enter a name.|Inserisci un nome.
Ingresa un saldo válido.|Enter a valid balance.|Inserisci un saldo valido.
Movimientos|Activity|Movimenti
Entradas|Income|Entrate
Salidas|Expenses|Uscite
Sin movimientos en este método todavía.|No activity for this method yet.|Ancora nessun movimento per questo metodo.
Editar método|Edit method|Modifica metodo
Eliminar método|Delete method|Elimina metodo
Clic: solo entradas · Doble clic: ver ambos|Click: income only · Double click: show both|Clic: solo entrate · Doppio clic: entrambi
Clic: solo salidas · Doble clic: ver ambos|Click: expenses only · Double click: show both|Clic: solo uscite · Doppio clic: entrambi
Editar método de pago|Edit payment method|Modifica metodo di pagamento
Nuevo método de pago|New payment method|Nuovo metodo di pagamento
 El saldo volverá a “{0}”.| The balance will return to “{0}”.| Il saldo tornerà a “{0}”.
¿Eliminar “{0}”?{1}|Delete “{0}”?{1}|Eliminare “{0}”?{1}
Método eliminado|Method deleted|Metodo eliminato
No se pudo eliminar.|Couldn't delete.|Impossibile eliminare.
Registrar dinero|Add money|Registra denaro
Descontar dinero|Deduct money|Scala denaro
Detalle de transacción|Transaction details|Dettaglio transazione
Todos los movimientos|All activity|Tutti i movimenti
Entradas y salidas de todos los métodos|Income and expenses across all methods|Entrate e uscite di tutti i metodi
Movimientos de este método|Activity for this method|Movimenti di questo metodo
Método no encontrado|Method not found|Metodo non trovato
Sin entradas en este método.|No income in this method.|Nessuna entrata in questo metodo.
Sin salidas en este método.|No expenses in this method.|Nessuna uscita in questo metodo.
Ver {0}|View {0}|Vedi {0}
Salida|Expense|Uscita
Entrada|Income|Entrata
Sin método|No method|Senza metodo
Urgencia|Urgency|Urgenza
Todas|All|Tutte
Todos|All|Tutti
Sin tareas con estos filtros.|No tasks match these filters.|Nessuna attività con questi filtri.
Inbox|Inbox|Inbox
Bloque: {0}|Block: {0}|Blocco: {0}
En bloque|In a block|In un blocco
Sin fecha|No date|Senza data
Detalle de tarea|Task details|Dettaglio attività
{0} tarea pendiente|{0} pending task|{0} attività in sospeso
{0} tareas pendientes|{0} pending tasks|{0} attività in sospeso
Escribe para buscar en toda la app.|Type to search the whole app.|Scrivi per cercare in tutta l'app.
Buscar tareas, finanzas, compras, notas, hábitos…|Search tasks, finances, shopping, notes, habits…|Cerca attività, finanze, spese, note, abitudini…
Vista|View|Vista
Vistas|Views|Viste
Resumen del día|Daily summary|Riepilogo del giorno
Tareas y bloques|Tasks and blocks|Attività e blocchi
Pagos y cobros|Payments and collections|Pagamenti e incassi
Lista de compras|Shopping list|Lista della spesa
Notas y recordatorios|Notes and reminders|Note e promemoria
Racha y calendario|Streak and calendar|Serie e calendario
Flotante del bloque actual|Floating view of the current block|Vista flottante del blocco attuale
Estadísticas|Statistics|Statistiche
En el dashboard|On the dashboard|Nella dashboard
Metas visuales|Visual goals|Obiettivi visivi
sueños|dreams|sogni
Ajustes y dominios|Settings and areas|Impostazioni e aree
Tarea|Task|Attività
Completada|Completed|Completata
Cobro|Collection|Incasso
Pago|Payment|Pagamento
Compra|Purchase|Acquisto
Archivada|Archived|Archiviata
Meta|Goal|Obiettivo
Lograda|Achieved|Raggiunto
Sin resultados.|No results.|Nessun risultato.
Escribe para buscar vistas o contenido.|Type to search views or content.|Scrivi per cercare viste o contenuti.
Precio|Price|Prezzo
Última vez|Last time|Ultima volta
Próxima|Next|Prossima
Poner en reposo|Pause|Metti in pausa
Eliminar|Delete|Elimina
Diaria|Daily|Giornaliera
Semanal|Weekly|Settimanale
Mensual|Monthly|Mensile
Anual|Yearly|Annuale
Artículo no encontrado|Item not found|Articolo non trovato
Activar|Turn on|Attiva
Editar artículo|Edit item|Modifica articolo
¿Eliminar "{0}"?|Delete "{0}"?|Eliminare "{0}"?
Artículo eliminado|Item deleted|Articolo eliminato
Artículo|Item|Articolo
Frecuencia|Frequency|Frequenza
Precio (USD)|Price (USD)|Prezzo (USD)
Por defecto|Default|Predefinito
Fechas|Dates|Date
Leche, pan…|Milk, bread…|Latte, pane…
Fondo|Pool|Fondo
No se encontró el artículo.|Item not found.|Articolo non trovato.
Servicio de compras no disponible. Recarga la página.|Shopping service unavailable. Reload the page.|Servizio spesa non disponibile. Ricarica la pagina.
Ingresa el nombre del artículo.|Enter the item name.|Inserisci il nome dell'articolo.
Ingresa un precio válido (0 o más).|Enter a valid price (0 or more).|Inserisci un prezzo valido (0 o più).
No se pudo guardar. Revisa los datos e intenta de nuevo.|Couldn't save. Check the data and try again.|Impossibile salvare. Controlla i dati e riprova.
Ubicación|Location|Posizione
Horario|Schedule|Orario
Pasos|Steps|Passaggi
Tarea no encontrada|Task not found|Attività non trovata
Min|Min|Min
Horas|Hours|Ore
Bloque|Block|Blocco
Fin|End|Fine
Añadir paso|Add step|Aggiungi passaggio
Más|More|Altro
Repetir|Repeat|Ripeti
No|No|No
Cada día|Every day|Ogni giorno
Cada semana|Every week|Ogni settimana
Cada mes|Every month|Ogni mese
Desde|From|Dal
Tope|Deadline|Scadenza
Crea un dominio primero.|Create an area first.|Crea prima un'area.
Estudiar…|Study…|Studiare…
Unidad|Unit|Unità
No se encontró la tarea.|Task not found.|Attività non trovata.
Paso|Step|Passaggio
Quitar paso|Remove step|Rimuovi passaggio
Servicio de tareas no disponible. Recarga la página.|Task service unavailable. Reload the page.|Servizio attività non disponibile. Ricarica la pagina.
Ingresa un título para la tarea.|Enter a title for the task.|Inserisci un titolo per l'attività.
Crea un dominio antes de guardar la tarea.|Create an area before saving the task.|Crea un'area prima di salvare l'attività.
La fecha tope no puede ser anterior al inicio.|The deadline can't be before the start.|La scadenza non può precedere l'inizio.
No se pudo guardar la tarea. Revisa los datos.|Couldn't save the task. Check the data.|Impossibile salvare l'attività. Controlla i dati.
Fotos|Photos|Foto
Quitar|Remove|Rimuovi
Viajar a Japón…|Travel to Japan…|Viaggiare in Giappone…
URL de foto|Photo URL|URL della foto
Máximo {0} fotos por meta.|Up to {0} photos per goal.|Massimo {0} foto per obiettivo.
Foto {0}|Photo {0}|Foto {0}
Quitar foto|Remove photo|Rimuovi foto
Nombre de la foto {0}|Name of photo {0}|Nome della foto {0}
"{0}" supera 30 MB.|"{0}" is larger than 30 MB.|"{0}" supera i 30 MB.
No se pudo leer "{0}".|Couldn't read "{0}".|Impossibile leggere "{0}".
No se encontró la meta.|Goal not found.|Obiettivo non trovato.
Servicio no disponible. Recarga la página.|Service unavailable. Reload the page.|Servizio non disponibile. Ricarica la pagina.
Ingresa el nombre de la meta.|Enter the goal name.|Inserisci il nome dell'obiettivo.
No se pudo guardar la meta.|Couldn't save the goal.|Impossibile salvare l'obiettivo.
Bolívares (Bs)|Bolivars (Bs)|Bolívar (Bs)
Euro (€)|Euro (€)|Euro (€)
Dólar (US$)|Dollar (US$)|Dollaro (US$)
Bienvenido|Welcome|Benvenuto
Hoy.|Today.|Oggi.
Hace más de un mes que no guardas un respaldo. Tus datos solo están en este dispositivo.|You haven't backed up in over a month. Your data only lives on this device.|Non fai un backup da più di un mese. I dati sono solo su questo dispositivo.
Respaldar|Back up|Fai il backup
Más tarde|Later|Più tardi
Capacidad hoy|Capacity today|Capacità di oggi
0 / 0 hoy|0 / 0 today|0 / 0 oggi
Tareas pendientes|Pending tasks|Attività in sospeso
Bloques hoy|Blocks today|Blocchi di oggi
Tipo de cambio|Exchange rate|Tasso di cambio
Reintentar|Retry|Riprova
Vence hoy|Due today|Scade oggi
Urgentes|Urgent|Urgenti
En bloques|In blocks|Nei blocchi
Por dominio|By area|Per area
Sin pendientes.|Nothing pending.|Niente in sospeso.
Sin pagos pendientes.|No pending payments.|Nessun pagamento in sospeso.
Sin compras pendientes.|No pending shopping.|Nessuna spesa in sospeso.
Esta semana|This week|Questa settimana
Tareas hechas|Tasks done|Attività fatte
Gastado|Spent|Speso
Recibido|Received|Ricevuto
Completadas|Completed|Completate
0 esta semana|0 this week|0 questa settimana
Pendientes|Pending|In sospeso
Liquidado mes|Settled this month|Saldato nel mese
0 con recordatorio|0 with reminder|0 con promemoria
Sin presupuestos de dominio.|No area budgets.|Nessun budget per area.
Abrir calculadora de tipo de cambio|Open exchange calculator|Apri il convertitore
Filtro de tareas|Task filter|Filtro attività
{0} día|{0} day|{0} giorno
{0} días|{0} days|{0} giorni
{0} · racha {1}|{0} · streak {1}|{0} · serie {1}
Calculadora de cambio|Exchange calculator|Convertitore
{0} / {1} hoy|{0} / {1} today|{0} / {1} oggi
Vencido|Overdue|Scaduto
{0} esta semana|{0} this week|{0} questa settimana
{0} alta · {1} media · {2} baja|{0} high · {1} medium · {2} low|{0} alta · {1} media · {2} bassa
{0} con recordatorio|{0} with reminder|{0} con promemoria
Nada vence hoy.|Nothing due today.|Niente in scadenza oggi.
Sin urgentes.|Nothing urgent.|Niente di urgente.
Sin tareas en bloques.|No tasks in blocks.|Nessuna attività nei blocchi.
Sin dominios.|No areas.|Nessuna area.
{0} pendiente|{0} pending|{0} in sospeso
{0} pendientes|{0} pending|{0} in sospeso
 · sin conexión| · offline| · offline
Cargando…|Loading…|Caricamento…
Error|Error|Errore
Life Control — Respaldo|Life Control — Backup|Life Control — Backup
Respaldo de tus datos de Life Control|Backup of your Life Control data|Backup dei tuoi dati di Life Control
El archivo no es un JSON válido.|The file is not valid JSON.|Il file non è un JSON valido.
El archivo no parece un respaldo de Life Control.|The file doesn't look like a Life Control backup.|Il file non sembra un backup di Life Control.
Respaldo inválido.|Invalid backup.|Backup non valido.
El total, tus métodos y los movimientos.|Your total, methods and activity.|Il totale, i metodi e i movimenti.
Fondo total|Total balance|Saldo totale
Añade un método con el nombre y saldo que quieras.|Add a method with any name and balance.|Aggiungi un metodo con nome e saldo a piacere.
Hechos|Done|Fatti
Sin pendientes por pagar.|Nothing to pay.|Niente da pagare.
Sin pendientes por cobrar.|Nothing to collect.|Niente da incassare.
Sin movimientos hechos.|No completed activity.|Nessun movimento completato.
FinanceService no disponible|Finance service unavailable|Servizio finanze non disponibile
Movimientos · {0}|Activity · {0}|Movimenti · {0}
Movimientos del fondo|Pool activity|Movimenti del fondo
Ver movimientos de {0}|View activity of {0}|Vedi i movimenti di {0}
Ver detalle: {0}|View details: {0}|Vedi dettaglio: {0}
Pagado {0}|Paid {0}|Pagato {0}
Cobrado {0}|Collected {0}|Incassato {0}
Vence {0}|Due {0}|Scade {0}
Movimiento eliminado|Entry deleted|Movimento eliminato
Accesos rápidos|Quick access|Accesso rapido
Abriendo enfoque…|Opening focus…|Apertura focus…
Marca lo de hoy. La racha se cuenta sola. Pulsa + para crear uno.|Check off today's. The streak counts itself. Tap + to create one.|Spunta quelle di oggi. La serie si conta da sola. Tocca + per crearne una.
Pausados|Paused|In pausa
Sin hábitos. Pulsa +.|No habits. Tap +.|Nessuna abitudine. Tocca +.
Filtro de hábitos|Habit filter|Filtro abitudini
{0}×/sem|{0}×/week|{0}×/sett
Diario|Daily|Giornaliero
HabitsService no disponible|Habits service unavailable|Servizio abitudini non disponibile
Editar hábito|Edit habit|Modifica abitudine
Hoy {0} de {1}|Today {0} of {1}|Oggi {0} di {1}
Hoy no toca ningún hábito|No habits due today|Oggi nessuna abitudine
Aún no hay hábitos. El botón + crea el primero.|No habits yet. The + button creates the first.|Ancora nessuna abitudine. Il pulsante + crea la prima.
Hoy no toca ninguno. Mira Todos.|None due today. See All.|Oggi nessuna. Guarda Tutti.
Nada en esta lista.|Nothing in this list.|Niente in questa lista.
Desmarcar {0} hoy|Uncheck {0} today|Togli la spunta a {0}
Marcar {0} hoy|Check {0} today|Segna {0} oggi
{0}/{1} esta semana|{0}/{1} this week|{0}/{1} questa settimana
récord {0}d|best {0}d|record {0}g
Pausado|Paused|In pausa
{0} días|{0} days|{0} giorni
Racha {0} · récord {1}|Streak {0} · best {1}|Serie {0} · record {1}
Últimos 7 días de {0}|Last 7 days of {0}|Ultimi 7 giorni di {0}
Opciones|Options|Opzioni
Quitar skip|Undo skip|Annulla salto
Saltar hoy|Skip today|Salta oggi
Ocultar mes|Hide month|Nascondi mese
Calendario|Calendar|Calendario
Reanudar|Resume|Riprendi
Pausar|Pause|Pausa
¿Eliminar este hábito? Se pierde el historial.|Delete this habit? Its history will be lost.|Eliminare questa abitudine? Lo storico andrà perso.
Hábito eliminado|Habit deleted|Abitudine eliminata
Notas y listas. Toca un ítem para cambiar el texto.|Notes and lists. Tap an item to change its text.|Note e liste. Tocca una voce per cambiarne il testo.
Activa las notificaciones|Turn on notifications|Attiva le notifiche
Para recibir recordatorios.|To receive reminders.|Per ricevere promemoria.
Activas|Active|Attive
Archivadas|Archived|Archiviate
Sin notas. Pulsa +.|No notes. Tap +.|Nessuna nota. Tocca +.
Filtro de notas|Note filter|Filtro note
NotesService no disponible|Notes service unavailable|Servizio note non disponibile
Archivadas ({0})|Archived ({0})|Archiviate ({0})
Editar ítem|Edit item|Modifica voce
Editar nota|Edit note|Modifica nota
Añadir ítem|Add item|Aggiungi voce
Añadir a la nota|Add to note|Aggiungi alla nota
Un ítem por línea.|One item per line.|Una voce per riga.
Se anexa al final de la nota.|Added to the end of the note.|Aggiunto in fondo alla nota.
Nuevo ítem|New item|Nuova voce
Texto a añadir|Text to add|Testo da aggiungere
Escribe algo para añadir.|Write something to add.|Scrivi qualcosa da aggiungere.
No se pudo añadir.|Couldn't add.|Impossibile aggiungere.
Nada archivado.|Nothing archived.|Niente in archivio.
Desfijar|Unpin|Sblocca
Restaurar|Restore|Ripristina
Archivar lista completada|Archive completed list|Archivia lista completata
Archivar|Archive|Archivia
Marcar pendiente|Mark pending|Segna da fare
Marcar hecho|Mark done|Segna fatto
Agregar|Add|Aggiungi
Añadir ítem a {0}|Add item to {0}|Aggiungi voce a {0}
Añadir contenido a {0}|Add content to {0}|Aggiungi contenuto a {0}
¿Eliminar esta nota?|Delete this note?|Eliminare questa nota?
Nota eliminada|Note deleted|Nota eliminata
Recordatorio|Reminder|Promemoria
Semana del {0}|Week of {0}|Settimana del {0}
VENCIDO|OVERDUE|SCADUTO
HOY|TODAY|OGGI
EN 1D|IN 1D|TRA 1G
EN {0}D|IN {0}D|TRA {0}G
El día, en bloques. Semana y mes sirven para saltar.|Your day in blocks. Week and month let you jump around.|La giornata a blocchi. Settimana e mese per spostarti.
Bloques|Blocks|Blocchi
Día|Day|Giorno
Semana|Week|Settimana
Mes|Month|Mese
0 pagos|0 payments|0 pagamenti
0 cobros|0 collections|0 incassi
0 compras|0 purchases|0 acquisti
Sin bloque|No block|Senza blocco
Sin bloques. Configura uno arriba.|No blocks. Set one up above.|Nessun blocco. Configurane uno sopra.
Lun|Mon|Lun
Mar|Tue|Mar
Mié|Wed|Mer
Jue|Thu|Gio
Vie|Fri|Ven
Sáb|Sat|Sab
Dom|Sun|Dom
Anterior|Previous|Precedente
Configurar Contenedor de Tiempo|Set up time block|Configura blocco di tempo
¿Eliminar esta tarea?|Delete this task?|Eliminare questa attività?
Tarea eliminada|Task deleted|Attività eliminata
{0} pago|{0} payment|{0} pagamento
{0} pagos|{0} payments|{0} pagamenti
{0} cobro|{0} collection|{0} incasso
{0} cobros|{0} collections|{0} incassi
{0} compra|{0} purchase|{0} acquisto
{0} compras|{0} purchases|{0} acquisti
Los bloques de hoy ya pasaron. Puedes mostrarlos en Perfil.|Today's blocks are over. You can show them in Profile.|I blocchi di oggi sono passati. Puoi mostrarli dal Profilo.
Bloque eliminado|Block deleted|Blocco eliminato
{0} sin bloque|{0} without block|{0} senza blocco
Crea un dominio en Perfil|Create an area in Profile|Crea un'area nel Profilo
Crea un dominio en Perfil primero.|Create an area in Profile first.|Crea prima un'area nel Profilo.
{0} tarea|{0} task|{0} attività
{0} tareas|{0} tasks|{0} attività
Libre|Free|Libero
Buenas noches|Good evening|Buonasera
Buenos días|Good morning|Buongiorno
Buenas tardes|Good afternoon|Buon pomeriggio
Nombre, tema, avisos y respaldo.|Name, theme, alerts and backup.|Nome, tema, notifiche e backup.
Aparece en el saludo del inicio.|Shown in the home greeting.|Compare nel saluto iniziale.
Guardar nombre|Save name|Salva nome
Apariencia|Appearance|Aspetto
Elige el tema visual de la app.|Choose the app's theme.|Scegli il tema dell'app.
Moneda|Currency|Valuta
Divisa para el tipo de cambio del Dashboard.|Currency for the Dashboard exchange rate.|Valuta per il cambio nella Dashboard.
Convertir USD a|Convert USD to|Converti USD in
Dominios|Areas|Aree
Áreas de tu vida con color para clasificar tareas y presupuestos.|Color-coded areas of your life to sort tasks and budgets.|Aree della tua vita con un colore per classificare attività e budget.
+ Nuevo|+ New|+ Nuova
Sin dominios todavía.|No areas yet.|Ancora nessuna area.
Sincronizar entre dispositivos|Move between devices|Trasferisci tra dispositivi
Exporta en un dispositivo e importa en otro (PC, tablet, iPhone). En iPhone: Compartir → Guardar en Archivos.|Export on one device and import on another (PC, tablet, iPhone). On iPhone: Share → Save to Files.|Esporta su un dispositivo e importa su un altro (PC, tablet, iPhone). Su iPhone: Condividi → Salva su File.
Exportar archivo|Export file|Esporta file
Importar archivo|Import file|Importa file
Opciones de la vista de bloques de tiempo.|Time block view options.|Opzioni della vista a blocchi.
Ocultar bloques de horario que ya pasaron|Hide time blocks that are over|Nascondi i blocchi già passati
Recordatorios|Reminders|Promemoria
Avisos del teléfono para tareas, hábitos y notas.|Phone alerts for tasks, habits and notes.|Notifiche per attività, abitudini e note.
Avisos activados|Alerts on|Notifiche attive
Actualizar app|Update app|Aggiorna app
Limpia la caché. Tus tareas y datos no se borran.|Clears the cache. Your tasks and data are kept.|Svuota la cache. Attività e dati restano.
Limpiar caché y recargar|Clear cache and reload|Svuota cache e ricarica
Presentación|Intro tour|Presentazione
El recorrido de cuando abriste la app.|The tour you saw when you first opened the app.|Il tour del primo avvio.
Ver presentación|Show tour|Mostra presentazione
Guía rápida|Quick guide|Guida rapida
Detalle de cada vista, si lo necesitas.|Details on each view, if you need them.|Dettagli di ogni vista, se servono.
Resumen: tareas (Todas / Vence hoy / Urgentes…), compras y finanzas, y estadísticas.|Summary: tasks (All / Due today / Urgent…), shopping, finances and statistics.|Riepilogo: attività (Tutte / Scade oggi / Urgenti…), spesa, finanze e statistiche.
Calendario día, semana o mes con bloques de tiempo, tareas y capacidad por fecha.|Day, week or month calendar with time blocks, tasks and capacity per date.|Calendario giorno, settimana o mese con blocchi, attività e capacità per data.
Cada método tiene su saldo y el fondo total es la suma. “Fondo para repartir” es opcional: si lo marcas, al crear otro método el saldo puede salir primero de ese.|Each method has a balance and the total is their sum. “Pool to distribute” is optional: if marked, a new method can take its balance from it.|Ogni metodo ha un saldo e il totale è la somma. “Fondo da ripartire” è facoltativo: se attivo, un nuovo metodo può prelevare da lì.
Listas por frecuencia. Marca lo comprado y calcula la próxima vez.|Lists by frequency. Check off what you bought and the next date is calculated.|Liste per frequenza. Spunta ciò che hai comprato e calcola la prossima volta.
Ideas y listas. Archívalas al terminar; no se borran.|Ideas and lists. Archive them when done; they aren't deleted.|Idee e liste. Archiviale quando finisci; non vengono cancellate.
Meta semanal, racha, calendario del mes, saltar un día y aviso a una hora.|Weekly goal, streak, monthly calendar, skipping a day and timed reminders.|Obiettivo settimanale, serie, calendario mensile, salto di un giorno e promemoria.
Modo enfoque|Focus mode|Modalità focus
Botón flotante: elige tareas del bloque actual y sal cuando termines. No es otra pestaña.|Floating button: work on the current block's tasks and leave when done. It isn't a separate tab.|Pulsante flottante: lavora sulle attività del blocco attuale ed esci quando finisci. Non è un'altra scheda.
Van en el Dashboard (plegables): progreso, notas y presupuestos.|On the Dashboard (collapsible): progress, notes and budgets.|Nella Dashboard (richiudibili): progressi, note e budget.
Tablero visual con tus metas e imágenes. Márcalas como logradas.|A visual board with your goals and images. Mark them achieved.|Una bacheca con obiettivi e immagini. Segnali come raggiunti.
Nombre, tema, moneda, dominios, notificaciones, respaldo y esta guía.|Name, theme, currency, areas, notifications, backup and this guide.|Nome, tema, valuta, aree, notifiche, backup e questa guida.
Funciones|Features|Funzioni
Búsqueda global|Global search|Ricerca globale
Botón de lupa en el menú: busca tareas, finanzas, compras, notas, hábitos y dominios.|Magnifier button in the menu: search tasks, finances, shopping, notes, habits and areas.|Lente nel menu: cerca attività, finanze, spese, note, abitudini e aree.
Áreas de tu vida con color (trabajo, salud…) para clasificar tareas y presupuestos.|Color-coded areas of your life (work, health…) to sort tasks and budgets.|Aree della tua vita con un colore (lavoro, salute…) per classificare attività e budget.
Tareas recurrentes|Recurring tasks|Attività ricorrenti
Al crear una tarea elige que se repita cada día, semana o mes; al completarla nace la siguiente.|When creating a task, set it to repeat daily, weekly or monthly; completing it creates the next one.|Creando un'attività puoi ripeterla ogni giorno, settimana o mese; completandola nasce la successiva.
Presupuestos por dominio|Budgets per area|Budget per area
El avance de presupuestos se ve en Estadísticas del Dashboard.|Budget progress appears in Dashboard statistics.|L'andamento dei budget è nelle statistiche della Dashboard.
Recordatorios y notificaciones|Reminders and notifications|Promemoria e notifiche
Activa el permiso aquí e instala la app en el teléfono para avisos en la barra del sistema.|Grant permission here and install the app on your phone to get system notifications.|Concedi il permesso qui e installa l'app sul telefono per le notifiche di sistema.
Moneda y tipo de cambio|Currency and exchange rate|Valuta e cambio
Elige Bs, € o US$; el Dashboard muestra la conversión desde el dólar actualizada.|Choose Bs, € or US$; the Dashboard shows the current conversion from the dollar.|Scegli Bs, € o US$; la Dashboard mostra la conversione aggiornata dal dollaro.
Claro, oscuro, rosa, morado y el resto. Se recuerda en este dispositivo.|Light, dark, pink, purple and more. Remembered on this device.|Chiaro, scuro, rosa, viola e altri. Ricordato su questo dispositivo.
Respaldo de datos|Data backup|Backup dei dati
Exporta un archivo con todo y vuélvelo a importar en otro dispositivo. En iPhone: Compartir → Archivos.|Export a file with everything and import it on another device. On iPhone: Share → Files.|Esporta un file con tutto e importalo su un altro dispositivo. Su iPhone: Condividi → File.
App instalable y sin conexión|Installable and offline app|App installabile e offline
Instálala desde tu navegador ("Añadir a inicio") y funciona offline; tus datos viven en el dispositivo.|Install it from your browser ("Add to Home Screen") and it works offline; your data stays on the device.|Installala dal browser ("Aggiungi a Home") e funziona offline; i dati restano sul dispositivo.
Actualizar / limpiar caché|Update / clear cache|Aggiorna / svuota cache
Fuerza la última versión de la app sin borrar tus datos.|Forces the latest app version without deleting your data.|Forza l'ultima versione senza cancellare i dati.
ej. Angelo|e.g. Angelo|es. Angelo
Nuevo dominio|New area|Nuova area
 · \${0}/mes| · \${0}/month| · \${0}/mese
Editar dominio|Edit area|Modifica area
Dominio eliminado|Area deleted|Area eliminata
Debe existir al menos un dominio. Las tareas se reasignan al eliminar uno.|At least one area must exist. Its tasks are reassigned when you delete one.|Deve esistere almeno un'area. Le attività vengono riassegnate eliminandone una.
Este dispositivo no muestra avisos.|This device doesn't show alerts.|Questo dispositivo non mostra notifiche.
Bloqueadas en el navegador. Actívalas desde sus ajustes.|Blocked in the browser. Enable them in its settings.|Bloccate dal browser. Attivale dalle impostazioni.
Avisos del teléfono apagados. Los de la app siguen en el botón Avisos.|Phone alerts off. In-app ones stay in the Alerts button.|Notifiche del telefono spente. Quelle dell'app restano nel pulsante Avvisi.
Avisos activados.|Alerts on.|Notifiche attivate.
Permiso denegado. Actívalo en los ajustes del navegador.|Permission denied. Enable it in the browser settings.|Permesso negato. Attivalo nelle impostazioni del browser.
No se activaron los avisos.|Alerts were not turned on.|Notifiche non attivate.
Generando respaldo…|Creating backup…|Creazione del backup…
StorageService no disponible|Storage unavailable|Archivio non disponibile
No hay datos para exportar todavía.|There's no data to export yet.|Non ci sono ancora dati da esportare.
Respaldo listo ({0} registros). Guárdalo en Archivos o envíalo a tu otro dispositivo.|Backup ready ({0} records). Save it to Files or send it to your other device.|Backup pronto ({0} elementi). Salvalo in File o invialo all'altro dispositivo.
Respaldo descargado ({0} registros). Impórtalo en el otro dispositivo.|Backup downloaded ({0} records). Import it on the other device.|Backup scaricato ({0} elementi). Importalo sull'altro dispositivo.
Exportación cancelada.|Export cancelled.|Esportazione annullata.
No se pudo exportar. Intenta de nuevo.|Couldn't export. Try again.|Impossibile esportare. Riprova.
Leyendo archivo…|Reading file…|Lettura del file…
No se pudo importar. Revisa el archivo.|Couldn't import. Check the file.|Impossibile importare. Controlla il file.
El respaldo está vacío.|The backup is empty.|Il backup è vuoto.
Esto reemplazará todos tus datos actuales en este dispositivo. ¿Continuar?|This will replace all current data on this device. Continue?|Sostituirà tutti i dati attuali su questo dispositivo. Continuare?
Importación cancelada.|Import cancelled.|Importazione annullata.
Importando datos…|Importing data…|Importazione dei dati…
Datos sincronizados ({0} registros). Recargando…|Data imported ({0} records). Reloading…|Dati importati ({0} elementi). Ricaricamento…
Limpiando caché…|Clearing cache…|Svuotamento cache…
No se pudo limpiar. Recarga manualmente.|Couldn't clear. Reload manually.|Impossibile svuotare. Ricarica manualmente.
Nombre guardado.|Name saved.|Nome salvato.
No se pudo guardar. Intenta de nuevo.|Couldn't save. Try again.|Impossibile salvare. Riprova.
En reposo|Paused|In pausa
Toca de nuevo|Due again|Da ricomprare
Toca hoy|Due today|Da fare oggi
Mañana|Tomorrow|Domani
En {0} días|In {0} days|Tra {0} giorni
Próximo: {0}|Next: {0}|Prossimo: {0}
Vencido ayer|Overdue since yesterday|Scaduto ieri
Vencido hace {0} días|Overdue by {0} days|Scaduto da {0} giorni
Lo que compras seguido. Toca un artículo para verlo.|What you buy often. Tap an item to view it.|Ciò che compri spesso. Tocca un articolo per vederlo.
Sin artículos.|No items.|Nessun articolo.
Editar seleccionado|Edit selected|Modifica selezionato
Eliminar seleccionado|Delete selected|Elimina selezionato
ShoppingService no disponible|Shopping service unavailable|Servizio spesa non disponibile
{0} · En reposo|{0} · Paused|{0} · In pausa
Deshacer|Undo|Annulla
No se pudo deshacer: los datos cambiaron.|Couldn't undo: the data changed.|Impossibile annullare: i dati sono cambiati.
Metas con fecha. A la derecha ves cuántos días faltan.|Goals with a date. The days remaining are on the right.|Obiettivi con data. A destra i giorni mancanti.
Aún no tienes metas. Toca + para añadir la primera.|No goals yet. Tap + to add the first.|Ancora nessun obiettivo. Tocca + per aggiungere il primo.
Hace 1 día|1 day ago|1 giorno fa
Hace {0} días|{0} days ago|{0} giorni fa
VisionService no disponible|Vision Board unavailable|Vision Board non disponibile
Editar meta|Edit goal|Modifica obiettivo
Vista de imagen|Image view|Vista immagine
Cerrar|Close|Chiudi
Foto ampliada|Enlarged photo|Foto ingrandita
Ver foto {0} de {1}|View photo {0} of {1}|Vedi foto {0} di {1}
Foto {0} de {1} lograda|Photo {0} of {1} achieved|Foto {0} di {1} raggiunta
{0}: lograda|{0}: achieved|{0}: raggiunto
{0} de {1} lograda|{0} of {1} achieved|{0} di {1} raggiunto
{0} de {1} logradas|{0} of {1} achieved|{0} di {1} raggiunti
✓ Lograda|✓ Achieved|✓ Raggiunto
Marcar lograda|Mark achieved|Segna raggiunto
¿Eliminar esta meta del Vision Board?|Delete this goal from the Vision Board?|Eliminare questo obiettivo dalla Vision Board?
Meta eliminada|Goal deleted|Obiettivo eliminato
Nuevo|New|Nuovo
Aquí irá el formulario.|The form goes here.|Qui andrà il modulo.
No se pudo cargar el formulario.|Couldn't load the form.|Impossibile caricare il modulo.
Navegación principal|Main navigation|Navigazione principale
Life Control — un clic al inicio, doble clic mueve el menú arriba o abajo|Life Control — click for home, double click to move the menu up or down|Life Control — un clic per la home, doppio clic sposta il menu
Buscar|Search|Cerca
Avisos|Alerts|Avvisi
Cerrar avisos|Close alerts|Chiudi avvisi
No hay avisos.|No alerts.|Nessun avviso.
Descartar aviso|Dismiss alert|Ignora avviso
StorageService no está disponible|Storage is unavailable|Archivio non disponibile
Sin conexión · última tasa conocida|Offline · last known rate|Offline · ultimo tasso noto
No se pudo obtener el tipo de cambio|Couldn't get the exchange rate|Impossibile ottenere il cambio
Moneda no disponible en la respuesta|Currency not available in the response|Valuta non presente nella risposta
Ajusta el saldo desde cada método de pago.|Adjust the balance from each payment method.|Modifica il saldo da ogni metodo di pagamento.
El saldo no puede ser negativo.|The balance can't be negative.|Il saldo non può essere negativo.
Tienes actividades pendientes en Life Control.|You have pending items in Life Control.|Hai attività in sospeso in Life Control.
Oye, tienes pendiente {0}.|Hey, you still have {0} pending.|Ehi, hai in sospeso {0}.
Oye, tienes pendientes: {0} y {1}.|Hey, you still have pending: {0} and {1}.|Ehi, hai in sospeso: {0} e {1}.
una nota|a note|una nota
una tarea|a task|un'attività
una compra|a purchase|un acquisto
tu hábito|your habit|la tua abitudine
Oye, tienes pendiente {0} ({1}).|Hey, you still have {0} pending ({1}).|Ehi, hai in sospeso {0} ({1}).
Oye, toca {0} ahora.|Hey, time for {0}.|Ehi, è ora di {0}.
Actividades pendientes|Pending items|Attività in sospeso
IndexedDB bloqueada. Cierra otras pestañas de Life Control e inténtalo de nuevo.|Database blocked. Close other Life Control tabs and try again.|Database bloccato. Chiudi le altre schede di Life Control e riprova.
Transacción abortada|Transaction aborted|Transazione interrotta
Tarde|Afternoon|Pomeriggio
Noche|Night|Sera
Compra: {0}|Purchase: {0}|Acquisto: {0}
0 min|0 min|0 min
0 minutos|0 minutes|0 minuti
día|day|giorno
días|days|giorni
hora|hour|ora
horas|hours|ore
minuto|minute|minuto
minutos|minutes|minuti
{0} y {1}|{0} and {1}|{0} e {1}
{0}, {1} y {2}|{0}, {1} and {2}|{0}, {1} e {2}
Indica hora de inicio y fin dentro del bloque.|Set a start and end time within the block.|Indica inizio e fine all'interno del blocco.
El horario debe estar entre {0} y {1}.|The time must be between {0} and {1}.|L'orario deve essere tra {0} e {1}.
La hora de fin debe ser posterior al inicio.|The end time must be after the start.|La fine deve essere successiva all'inizio.
NotFound|Not found|Non trovato
Te enviamos un correo para cambiarla.|We'll email you so you can change it.|Ti inviamo un'email per cambiarla.
Enviar correo|Send email|Invia email
Revisa tu correo|Check your email|Controlla l'email
Si trae un código, escríbelo aquí. Si trae un enlace, tócalo una sola vez y crea la contraseña en la página que se abre.|If it has a code, type it here. If it has a link, tap it just once and create the password on the page that opens.|Se contiene un codice, scrivilo qui. Se contiene un link, toccalo una sola volta e crea la password nella pagina che si apre.
Código del correo|Code from the email|Codice dell'email
Escribe el código numérico del correo.|Type the numeric code from the email.|Scrivi il codice numerico dell'email.
El código es incorrecto o caducó. Pide otro.|The code is wrong or expired. Request a new one.|Il codice è errato o scaduto. Richiedine un altro.
Correo o contraseña incorrectos. Si nunca creaste una contraseña, usa «Olvidé mi contraseña».|Wrong email or password. If you never created a password, use “Forgot my password”.|Email o password errati. Se non hai mai creato una password, usa «Password dimenticata».
Se alcanzó el límite de correos. Espera una hora y pide otro.|Email limit reached. Wait an hour and request another.|Limite di email raggiunto. Attendi un'ora e richiedine un'altra.
Inicia sesión|Sign in|Accedi
Iniciar sesión|Sign in|Accedi
Verás los datos guardados en tu cuenta.|You'll see the data saved in your account.|Vedrai i dati salvati nel tuo account.
Crea tu cuenta|Create your account|Crea il tuo account
Lo que ya tienes en este dispositivo se guarda en ella.|What you already have on this device is saved to it.|Ciò che hai su questo dispositivo viene salvato lì.
Recupera tu contraseña|Recover your password|Recupera la password
Elige la que usarás a partir de ahora.|Choose the one you'll use from now on.|Scegli quella che userai d'ora in poi.
Ver|Show|Mostra
Ocultar|Hide|Nascondi
¿No tienes cuenta? Créala|No account? Create one|Non hai un account? Crealo
¿Ya tienes cuenta? Inicia sesión|Have an account? Sign in|Hai già un account? Accedi
Volver a iniciar sesión|Back to sign in|Torna all'accesso
Sesión iniciada.|Signed in.|Accesso effettuato.
No se cambió nada en este dispositivo.|Nothing changed on this device.|Nulla è cambiato su questo dispositivo.
Cuenta creada. Tus datos quedaron guardados.|Account created. Your data is saved.|Account creato. I tuoi dati sono salvati.
Se mostrarán los datos de tu cuenta y se borrará lo que hay ahora en este dispositivo. ¿Continuar?|Your account's data will be shown and what's on this device now will be erased. Continue?|Verranno mostrati i dati del tuo account e quelli del dispositivo saranno cancellati. Continuare?
Organiza tu día|Plan your day|Organizza la giornata
Por la mañana|Morning|Mattina
Por la tarde|Afternoon|Pomeriggio
Por la noche|Evening|Sera
Reparte las tareas en bloques. Las urgentes van primero y las que se repiten vuelven solas.|Split tasks into blocks. Urgent ones go first and repeating ones come back on their own.|Dividi le attività in blocchi. Le urgenti vanno prima e quelle ripetute tornano da sole.
Un botón flotante muestra solo lo que toca ahora.|A floating button shows only what's due now.|Un pulsante mobile mostra solo ciò che tocca ora.
Cuida tu dinero|Look after your money|Cura i tuoi soldi
Efectivo|Cash|Contanti
Banco|Bank|Banca
Total|Total|Totale
Cada método tiene su saldo y el total se suma solo.|Each method has its balance and the total adds up by itself.|Ogni metodo ha il suo saldo e il totale si somma da solo.
Al marcar algo como comprado, se anota el gasto.|Marking something as bought logs the expense.|Segnando un acquisto si registra la spesa.
Sé constante|Keep it up|Sii costante
4 de 5 esta semana|4 of 5 this week|4 su 5 questa settimana
Lista para el fin de semana|Weekend list|Lista per il weekend
Viajar: faltan 90 días|Travel: 90 days left|Viaggiare: mancano 90 giorni
Pon una meta semanal y mira tu racha.|Set a weekly goal and watch your streak.|Fissa un obiettivo settimanale e segui la serie.
Tus metas con foto y fecha, en el inicio.|Your goals with photo and date, on the home screen.|I tuoi obiettivi con foto e data, nella home.
Llévalo contigo|Take it with you|Portala con te
Teléfono|Phone|Telefono
Laptop|Laptop|Portatile
Tus datos|Your data|I tuoi dati
Los mismos datos|The same data|Gli stessi dati
La cuenta es opcional. Con ella, tus datos se guardan solos y aparecen en todos tus dispositivos. Sin ella, se quedan en este.|The account is optional. With it, your data saves itself and appears on all your devices. Without it, it stays on this one.|L'account è facoltativo. Con esso i dati si salvano da soli e compaiono su tutti i dispositivi. Senza, restano su questo.
Usar sin cuenta|Use without an account|Usa senza account
Pagar el internet|Pay the internet bill|Pagare internet
Comprar café|Buy coffee|Comprare il caffè
Leer 20 minutos|Read 20 minutes|Leggere 20 minuti
Tareas, dinero y hábitos juntos. Funciona sin internet y sin cuenta.|Tasks, money and habits together. Works offline and without an account.|Attività, soldi e abitudini insieme. Funziona offline e senza account.
Hazla tuya|Make it yours|Rendila tua
Texto o listas, con avisos a una hora.|Text or lists, with timed reminders.|Testo o liste, con promemoria a orario.
Empezar|Get started|Inizia
Tu cuenta|Your account|Il tuo account
Opcional. Con una cuenta, tus datos te siguen a cualquier dispositivo.|Optional. With an account, your data follows you to any device.|Facoltativo. Con un account, i tuoi dati ti seguono su ogni dispositivo.
Contraseña|Password|Password
Crear cuenta|Create account|Crea account
Ya tengo cuenta|I have an account|Ho già un account
Olvidé mi contraseña|Forgot my password|Password dimenticata
Contraseña nueva|New password|Nuova password
Guardar contraseña|Save password|Salva password
Este dispositivo y tu cuenta tienen datos distintos. Elige cuál conservar.|This device and your account have different data. Choose which to keep.|Questo dispositivo e il tuo account hanno dati diversi. Scegli quali tenere.
Usar lo de mi cuenta|Use my account data|Usa i dati dell'account
Usar lo de este dispositivo|Use this device's data|Usa i dati del dispositivo
Sincronizar ahora|Sync now|Sincronizza ora
Confirma tu correo con el enlace que te enviamos y luego entra.|Confirm your email with the link we sent, then sign in.|Conferma l'email con il link inviato, poi accedi.
Ese correo ya tiene cuenta. Entra o recupera la contraseña.|That email already has an account. Sign in or recover the password.|Questa email ha già un account. Accedi o recupera la password.
La contraseña es muy débil. Usa una más larga.|The password is too weak. Use a longer one.|La password è troppo debole. Usane una più lunga.
Usa una contraseña distinta a la anterior.|Use a password different from the previous one.|Usa una password diversa dalla precedente.
El servicio de correo todavía no puede enviar a esta dirección.|The email service can't send to this address yet.|Il servizio email non può ancora inviare a questo indirizzo.
La contraseña necesita al menos {0} caracteres.|The password needs at least {0} characters.|La password richiede almeno {0} caratteri.
Hay cambios por guardar.|There are unsaved changes.|Ci sono modifiche da salvare.
Guardado en tu cuenta: {0}|Saved to your account: {0}|Salvato nel tuo account: {0}
Creando cuenta…|Creating account…|Creazione account…
Entrando…|Signing in…|Accesso…
Cuenta creada. Confírmala con el enlace de tu correo y luego entra.|Account created. Confirm it with the link in your email, then sign in.|Account creato. Confermalo con il link nell'email, poi accedi.
Guardando…|Saving…|Salvataggio…
Contraseña actualizada.|Password updated.|Password aggiornata.
Sincronizando…|Syncing…|Sincronizzazione…
Se reemplazará lo de este dispositivo con lo de tu cuenta. ¿Continuar?|This device's data will be replaced by your account's. Continue?|I dati del dispositivo saranno sostituiti da quelli dell'account. Continuare?
Se reemplazará lo de tu cuenta con lo de este dispositivo. ¿Continuar?|Your account data will be replaced by this device's. Continue?|I dati dell'account saranno sostituiti da quelli del dispositivo. Continuare?
Hay dos versiones de tus datos. Elige cuál conservar en Perfil.|There are two versions of your data. Choose which to keep in Profile.|Ci sono due versioni dei tuoi dati. Scegli quale tenere nel Profilo.
Correo|Email|Email
Cerrar sesión|Sign out|Esci
Tu sesión caducó. Vuelve a entrar.|Your session expired. Sign in again.|La sessione è scaduta. Accedi di nuovo.
Demasiados intentos. Espera un rato y prueba otra vez.|Too many attempts. Wait a while and try again.|Troppi tentativi. Attendi un po' e riprova.
Sin conexión. Prueba cuando tengas internet.|You're offline. Try again when you have internet.|Sei offline. Riprova quando hai internet.
No se pudo completar. Intenta de nuevo.|Couldn't complete. Try again.|Operazione non riuscita. Riprova.
Escribe un correo válido.|Enter a valid email.|Inserisci un'email valida.
Enviando…|Sending…|Invio…
Comprobando…|Checking…|Verifica…
Subiendo…|Uploading…|Caricamento…
Descargando…|Downloading…|Scaricamento…
Cerrando sesión…|Signing out…|Disconnessione…
`;

export const DICTIONARY = new Map(
   RAW.split('\n')
      .filter(Boolean)
      .map((line) => {
         const [es, en, it] = line.split('|');
         return [es, [en, it]];
      })
);

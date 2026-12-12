/** Mensajes exactos devueltos por Rust y su equivalente en inglés. */
const EXACTOS: Record<string, string> = {
  "El archivo JSON no es válido": "The JSON file is not valid",
  "Falta el tema personalizado": "The custom theme is missing",
  "Elige un tema personalizado instalado": "Choose an installed custom theme",
  "La versión del respaldo no es compatible": "The backup version is not compatible",
  "El respaldo usa un tema personalizado que no incluye":
    "The backup uses a custom theme it does not include",
  "El nombre es demasiado largo": "The name is too long",
  "La categoría es demasiado larga": "The category is too long",
  "Las etiquetas son demasiado largas o demasiadas": "The tags are too long or too numerous",
  "El id del editor no es válido": "The editor id is not valid",
  "Hay una raíz sin ruta": "There is a root folder without a path",
  "Hay raíces repetidas": "There are duplicate root folders",
  "Hay editores repetidos": "There are duplicate editors",
  "Hay terminales repetidos": "There are duplicate terminals",
  "El tema tiene demasiados colores": "The theme has too many colors",
  "La carpeta no existe": "The folder does not exist",
  "Esa carpeta ya está añadida": "That folder is already added",
  "La carpeta no existe o no se puede abrir": "The folder does not exist or cannot be opened",
  "No existe ese editor": "That editor does not exist",
  "No existe ese terminal": "That terminal does not exist",
  "Ya existe un editor con ese id": "An editor with that id already exists",
  "Ya existe un terminal con ese id": "A terminal with that id already exists",
  "Elige otro editor antes de quitar este": "Choose another editor before removing this one",
  "Elige otro terminal antes de quitar este": "Choose another terminal before removing this one",
  "No se puede quitar el único editor": "Cannot remove the only editor",
  "No se puede quitar el único terminal": "Cannot remove the only terminal",
  "El nombre y el comando son demasiado largos": "The name and command are too long",
  "La plantilla tiene demasiados argumentos": "The template has too many arguments",
  "No hay editores configurados": "No editors are configured",
  "No hay terminales configurados": "No terminals are configured",
  "Falta la ruta del proyecto": "The project path is missing",
  "Falta la ruta de la carpeta": "The folder path is missing",
  "La ruta no es válida": "The path is not valid",
  "El proyecto no está en una carpeta raíz": "The project is not in a root folder",
  "La búsqueda es demasiado larga": "The search is too long",
  "La ruta de destino no tiene carpeta": "The destination path has no folder",
  "La ruta de destino no tiene nombre": "The destination path has no name",
  "Ya existe un tema con ese id": "A theme with that id already exists",
  "No existe ese tema": "That theme does not exist",
  "No está la ventana principal": "The main window is not available",
};

interface Patron {
  expresion: RegExp;
  ingles: string;
}

const PATRONES: Patron[] = [
  {
    expresion: /^No se pudo completar la operación \((.+)\)$/,
    ingles: "Could not complete the operation ({0})",
  },
  {
    expresion: /^No se pudo leer la carpeta: (.+)$/,
    ingles: "Could not read the folder: {0}",
  },
  {
    expresion: /^No se pudo leer la ruta: (.+)$/,
    ingles: "Could not read the path: {0}",
  },
  {
    expresion: /^No se pudo leer el archivo: (.+)$/,
    ingles: "Could not read the file: {0}",
  },
  {
    expresion: /^No se pudo escribir el archivo: (.+)$/,
    ingles: "Could not write the file: {0}",
  },
  {
    expresion: /^No se pudo abrir (.+): (.+)$/,
    ingles: "Could not open {0}: {1}",
  },
  {
    expresion: /^No se pudo obtener la carpeta de configuración: (.+)$/,
    ingles: "Could not get the configuration folder: {0}",
  },
  {
    expresion: /^No se pudo avisar a las ventanas: (.+)$/,
    ingles: "Could not notify the windows: {0}",
  },
  { expresion: /^No se pudo mostrar: (.+)$/, ingles: "Could not show: {0}" },
  { expresion: /^No se pudo enfocar: (.+)$/, ingles: "Could not focus: {0}" },
  {
    expresion: /^El id del (editor|terminal) no puede estar vacío$/,
    ingles: "The {0} id cannot be empty",
  },
  {
    expresion: /^El nombre del (editor|terminal) no puede estar vacío$/,
    ingles: "The {0} name cannot be empty",
  },
  {
    expresion: /^El comando del (editor|terminal) no puede estar vacío$/,
    ingles: "The {0} command cannot be empty",
  },
  {
    expresion: /^El (editor|terminal) preferido no puede estar vacío$/,
    ingles: "The preferred {0} cannot be empty",
  },
  {
    expresion: /^El id del (editor|terminal) admite hasta 64 letras, números, guiones o guiones bajos$/,
    ingles: "The {0} id allows up to 64 letters, numbers, hyphens or underscores",
  },
  {
    expresion: /^El tema personalizado admite hasta 64 letras, números, guiones o guiones bajos$/,
    ingles: "The custom theme allows up to 64 letters, numbers, hyphens or underscores",
  },
  {
    expresion: /^La plantilla del (editor|terminal) tiene argumentos vacíos$/,
    ingles: "The {0} template has empty arguments",
  },
  {
    expresion: /^La plantilla del (editor|terminal) debe usar \{path\} una vez$/,
    ingles: "The {0} template must use {path} once",
  },
  {
    expresion: /^No se puede cambiar el id del (editor|terminal)$/,
    ingles: "Cannot change the {0} id",
  },
  {
    expresion: /^El color (.+) no es una variable CSS$/,
    ingles: "The color {0} is not a CSS variable",
  },
  {
    expresion: /^El nombre del color (.+) no es válido$/,
    ingles: "The color name {0} is not valid",
  },
  { expresion: /^El color (.+) no es válido$/, ingles: "The color {0} is not valid" },
  { expresion: /^(.+) no puede estar vacío$/, ingles: "{0} cannot be empty" },
  {
    expresion: /^(.+) admite hasta 64 letras, números, guiones o guiones bajos$/,
    ingles: "{0} allows up to 64 letters, numbers, hyphens or underscores",
  },
];

function sustituir(ingles: string, coincidencia: RegExpMatchArray): string {
  return ingles.replace(/\{(\d+)\}/g, (_, indice: string) => coincidencia[Number(indice) + 1] ?? "");
}

export function traducirError(mensaje: string): string {
  const exacto = EXACTOS[mensaje];
  if (exacto) return exacto;
  for (const { expresion, ingles } of PATRONES) {
    const coincidencia = mensaje.match(expresion);
    if (coincidencia) return sustituir(ingles, coincidencia);
  }
  return mensaje;
}

// 31/12 (Víctor: "dividir todas las funciones del bot en diferentes pantallas" y "quiero tener visibles todas, porque si
// no, no me voy a acordar de ninguna"): todo lo que hace el bot, repartido por área y dicho con palabras de todos los días.
// Lo usa web/app.html (pantallas de área y buscador). test/areas-app.test.js controla que no falte ningún comando:
// al agregar uno nuevo al bot, hay que ponerlo acá en su área.
//
// Cada función: [qué hace, '#pantalla' de la app o '/comando' del bot, qué hay que completar (si pide algo)].
(function (raiz) {
  const AREAS = [
    { id: 'logistica', nombre: 'Logística', sub: 'Pedidos, reparto, cómo llegar', grupos: [
      { t: 'En la calle', f: [
        ['Cómo llegar a un cliente', '#llegar'],
        ['Armar el reparto de una zona', '#reparto'],
        ['Reparto según el huevo que llevo', '/reparto', 'zona, maples y docenas (ej. oeste 40 maples 15 docenas)'],
        ['Hoja de ruta del día', '/ruta'],
        ['Qué puedo entregar ya', '/listo'],
        ['Plan del día', '/hoy'],
        ['Avisar a una zona que paso', '/avisar'],
        ['PDF de pedidos por zona', '/pdfdia'],
      ] },
      { t: 'Pedidos', f: [
        ['Ver y confirmar pedidos', '#pedidos'],
        ['Cargar un pedido nuevo', '#nuevo'],
        ['Todo lo pendiente', '/pendientes'],
        ['Pendientes de una zona', '/zona', 'la zona: oeste, sur o capital'],
        ['Pendientes de un cliente', '/cliente', 'el nombre del cliente'],
        ['Quién pidió un producto', '/quien', 'el producto o el proveedor'],
        ['Corregir un pedido', '/corregir', 'el número de pedido'],
        ['Cancelar un pedido', '/cancelarpedido', 'el cliente o el número de pedido'],
        ['Pedidos con día de entrega', '/entrega'],
        ['Pedidos viejos sin entregar', '/viejos'],
      ] },
      { t: 'Preparar', f: [
        ['Cuánto huevo falta armar', '#preparar'],
        ['Lista para armar los pedidos', '/preparar'],
        ['Anotar huevo ya armado', '/armado', 'cuánto armaste (ej. 22 maples)'],
      ] },
      { t: 'Entregas', f: [
        ['Marcar un pedido entregado', '/entregado', 'el número de pedido'],
        ['Entregas registradas', '/entregas'],
        ['Lo que llegó y no se entregó ni facturó', '/revision'],
      ] },
    ] },
    { id: 'ventas', nombre: 'Ventas', sub: 'Facturar, cobrar, quién te debe', grupos: [
      { t: 'Facturar', f: [
        ['Facturar y entregar', '#lista'],
        ['Notas hechas en la app', '#facturadas'],
        ['Facturar desde el bot', '/factura'],
        ['Pantalla de facturas de Telegram', '/pantallafactura'],
        ['Buscar, corregir o anular una factura', '/facturas'],
        ['Cuánto facturé de un producto', '/facturado', 'el producto o el proveedor'],
      ] },
      { t: 'Cobrar', f: [
        ['Quién me debe', '/cobranzas'],
        ['Anotar un cobro', '/cobrar', 'cliente, monto y forma (ej. Bragado 150000 efectivo)'],
        ['Recibos hechos', '/recibos'],
        ['Estado de cuenta en PDF', '/estadocuenta', 'el nombre del cliente'],
        ['Cargar una deuda vieja de un cliente', '/saldoanterior', 'cliente y monto (ej. Gerardo 12500)'],
        ['Ventas cobradas por transferencia', '/transferencias'],
      ] },
      { t: 'Devoluciones y descuentos', f: [
        ['Un cliente me devuelve mercadería', '/devolvio', 'cliente y qué devuelve (ej. Gramon 3 relish)'],
        ['Cambios por mercadería en mal estado', '/cambios'],
        ['Descuento fijo de un cliente', '/descuento', 'cliente y porcentaje (ej. Jorge 10)'],
        ['Sumar maples de huevos rotos', '/maplesrotos', 'cliente y cuántos (ej. Bety 2)'],
        ['Lo que me llevo para casa', '/parami'],
      ] },
      { t: 'ARCA', f: [
        ['Facturas electrónicas emitidas', '/facturasarca'],
        ['Cargar el CUIT de un cliente', '/cuit', 'Cliente = CUIT condición'],
        ['Consultar un CUIT en ARCA', '/padron', 'el CUIT'],
        ['Pedirles los datos fiscales a los clientes', '/pedirdatos'],
        ['Configuración de ARCA', '/arca'],
      ] },
    ] },
    { id: 'compras', nombre: 'Compras', sub: 'Pedir, cargar facturas, pagar', grupos: [
      { t: 'Pedir a proveedores', f: [
        ['Compras: qué falta pedir y a quién debo', '#compras'],
        ['Hacer la orden de compra', '/notas'],
        ['Órdenes de compra hechas', '/oc'],
        ['Pendientes por proveedor', '/proveedores'],
        ['Hasta cuándo se le pide a cada uno', '/plazo'],
        ['Pedir de más, para stock', '/extra', 'cantidad y producto (ej. 10 pan de molde con sal)'],
      ] },
      { t: 'Cargar lo que llegó', f: [
        ['Cargar factura o nota de crédito', '/compras'],
        ['Sacarle la foto a una factura', '/escanear'],
        ['Compra sin factura', '/compra', 'proveedor, cantidad, producto y total (ej. imprentero 2000 fajas 55000)'],
        ['Pasar una orden de compra a factura', '/ocfactura', 'el proveedor'],
        ['Devolverle mercadería a un proveedor', '/devolucion', 'proveedor, cantidad y producto'],
        ['Fotos de facturas guardadas', '/archivo'],
      ] },
      { t: 'Pagar', f: [
        ['Cuánto le debo a cada proveedor', '/deudas'],
        ['Pagarle a un proveedor', '/pagar'],
        ['Órdenes de pago en PDF', '/ordenespago'],
        ['Cuenta corriente en PDF', '/extracto', 'el proveedor'],
        ['Anotar una deuda sin factura', '/deuda', 'proveedor, monto y concepto (ej. Imprentero 800000 etiquetas)'],
        ['Buscar pagos que no bajaron la deuda', '/revisarpagos'],
      ] },
    ] },
    { id: 'altas', nombre: 'Clientes y datos', sub: 'Fichas, teléfonos, direcciones, listas', grupos: [
      { t: 'Clientes', f: [
        ['Fichas y cuentas de clientes', '#clientes'],
        ['Crear o editar clientes', '/clientes'],
        ['Cambiarle el nombre a un cliente', '/renombrar', 'Nombre = Nombre nuevo'],
        ['Dar de baja un cliente', '/bajacliente', 'el nombre del cliente'],
        ['Marcar un cliente particular', '/particular'],
      ] },
      { t: 'Datos de un cliente', f: [
        ['Dirección', '/direccion', 'Cliente = dirección'],
        ['Teléfono', '/telefono', 'Cliente = número'],
        ['Segundo teléfono', '/telefono2', 'Cliente = número y nombre'],
        ['A quién saludar en los mensajes', '/contacto', 'Cliente = nombre'],
        ['Clientes sin zona', '/sinzona'],
        ['No mandarle más avisos', '/noavisar', 'el nombre del cliente'],
        ['Volver a mandarle avisos', '/siavisar', 'el nombre del cliente'],
      ] },
      { t: 'Su lista de precios', f: [
        ['Mandarle el link de su lista', '/link', 'el nombre del cliente'],
        ['Todos los links', '/links'],
        ['Mi propia lista, para mirar', '/milista'],
        ['Quién entró a ver su lista', '/visitas'],
        ['Qué buscan en la lista', '/interes'],
      ] },
      { t: 'Comercios nuevos', f: [
        ['Agregar un comercio que todavía no compra', '/potencial', 'comercio, teléfono y contacto'],
        ['Cargar varios contactos juntos', '/potenciales'],
      ] },
      { t: 'Proveedores', f: [
        ['Teléfono de un proveedor', '/telproveedor', 'Proveedor = número y nombre'],
        ['Avisar las vacaciones de un proveedor', '/vacaciones', 'proveedor, último día y día que vuelve'],
      ] },
    ] },
    { id: 'productos', nombre: 'Productos', sub: 'Precios, costos, stock', grupos: [
      { t: 'Precios', f: [
        ['Buscar y cambiar precio, costo o foto', '#productos'],
        ['Buscar desde el bot', '/buscar', 'el nombre o el código'],
        ['Precio fijo para particulares', '/precioparticular', 'código y precio (ej. 6302 9500)'],
        ['Recargo de los particulares', '/recargoparticular'],
        ['Clientes con precio especial', '/preciosespeciales'],
        ['Avisar aumentos', '/aumentos'],
        ['Actualizar precios con el Excel', '/importar'],
      ] },
      { t: 'Stock y costos', f: [
        ['Cuánto stock tengo', '/stock'],
        ['Anotar lo que conté', '/conteo', 'producto y cantidad (ej. huevo 45 docenas)'],
        ['Huevos rotos', '/merma'],
        ['Cuánto me cuesta el maple y la docena', '/costos'],
        ['Cambiar el costo de un insumo', '/insumo', 'insumo, costo y cantidad (ej. fajas 45000 2000)'],
        ['Productos agotados', '/agotados'],
      ] },
      { t: 'Lista y catálogo', f: [
        ['Lista de precios en PDF', '/lista'],
        ['Catálogo con fotos en PDF', '/catalogo'],
        ['Productos sin foto', '/fotos'],
        ['Ponerle un apodo a un producto', '/apodo', 'apodo = código'],
      ] },
    ] },
    { id: 'dinero', nombre: 'Plata', sub: 'Caja, gastos, ganancia, deudas', grupos: [
      { t: 'Cómo estoy', f: [
        ['Plata: qué me deben y qué debo', '#plata'],
        ['Números del negocio', '#numeros'],
        ['Contar la caja', '/caja'],
        ['Dónde estoy parado', '/posicion'],
        ['Cuánto gané', '/ganancia'],
        ['Cierre del día', '/cierre'],
        ['Cierre del mes', '/cierremes'],
        ['Informe en PDF con gráficos', '/numeros'],
      ] },
      { t: 'Gastos', f: [
        ['Ver y cargar gastos', '#gastos'],
        ['Gastos por período', '/gastos'],
        ['Detalle de gastos de un día', '/gastosdetalle'],
        ['Gráfico de gastos', '/graficogastos'],
        ['Cuánto necesito para vivir', '/vivir'],
      ] },
      { t: 'Camioneta', f: [
        ['Cuánto llevo gastado en la camioneta', '/camioneta'],
        ['Costo por kilómetro', '/km'],
        ['Se terminó el gas', '/singas', 'los kilómetros (ej. 431600)'],
      ] },
      { t: 'Deudas y préstamos', f: [
        ['En qué va la plata de la semana', '/prioridades'],
        ['Plan para quedar en cero', '/plan'],
        ['Pagos con fecha', '/compromiso'],
        ['Proveedores para pagar antes de una fecha', '/urgente'],
        ['Qué debo de préstamos', '/prestamos'],
        ['Me prestaron plata', '/prestamo', 'quién, monto y forma (ej. Eve 550000 efectivo)'],
        ['Devolví un préstamo', '/devolverprestamo', 'a quién, monto y forma (ej. Eve 200000 mp)'],
        ['Me dieron plata, sin devolver', '/aporte', 'quién, monto y forma (ej. Mamá 300000 banco)'],
      ] },
      { t: 'Qué me deja más', f: [
        ['Ranking de clientes', '/rankingclientes'],
        ['Ranking de proveedores', '/rankingproveedores'],
        ['Elegir un ranking', '/ranking'],
      ] },
    ] },
    { id: 'avisos', nombre: 'Avisos y sistema', sub: 'WhatsApp, recordatorios, respaldo', grupos: [
      { t: 'Recordatorios', f: [
        ['Lo que anoté para no olvidar', '/recordatorios'],
        ['Anotar algo', '/anotar', 'lo que no te querés olvidar'],
        ['Tachar algo hecho', '/tachar', 'lo que ya hiciste'],
        ['Mensaje de la mañana', '/manana'],
      ] },
      { t: 'WhatsApp e Instagram', f: [
        ['Pedirles el pedido del Peregrino', '/peregrino'],
        ['Estado de WhatsApp de hoy', '/estado'],
        ['Todos los estados', '/estados'],
        ['Publicaciones de Instagram', '/instagram'],
        ['Tarjetas de Navidad para clientes', '/navidad'],
        ['Tarjetas de Navidad para proveedores', '/navidadproveedores'],
      ] },
      { t: 'Ayuda', f: [
        ['Preguntar cómo se hace algo', '/como', 'qué querés hacer'],
        ['Manual en PDF', '/manual'],
        ['Todos los comandos', '/ayuda'],
        ['Menú del bot', '/menu'],
      ] },
      { t: 'Sistema', f: [
        ['Actualizar el bot', '/actualizar'],
        ['Hacer un respaldo', '/respaldo'],
        ['Últimos errores', '/errores'],
        ['Detalle de un error', '/error', 'el número de caso'],
        ['Cancelar lo que estaba haciendo', '/cancelar'],
        ['Cuánto usé la inteligencia artificial', '/consumo'],
        ['Aviso si el bot se cae', '/vigilante'],
        ['Probar el lector de facturas', '/lector'],
      ] },
    ] },
  ];
  // Comandos que no van en las pantallas, y por qué
  const AFUERA = {
    app: 'es esta misma app',
    saltear: 'es un paso interno al cargar los datos de un cliente nuevo',
    miid: 'es para configurar el bot',
  };
  raiz.AREAS = AREAS; raiz.AFUERA = AFUERA;
  if (typeof module !== 'undefined' && module.exports) module.exports = { AREAS, AFUERA };
})(typeof window !== 'undefined' ? window : {});

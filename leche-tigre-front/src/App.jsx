import { useState, useEffect, useRef } from 'react';
import './App.css';

const EditIcon = () => (
  <svg className="action-icon" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M4 16.8V20h3.2L18.4 8.8l-3.2-3.2L4 16.8Z" />
    <path d="m13.9 6.9 3.2 3.2M14.2 4.7l1.1-1.1a1.7 1.7 0 0 1 2.4 0l1.7 1.7a1.7 1.7 0 0 1 0 2.4l-1.1 1.1" />
  </svg>
);

const DeleteIcon = () => (
  <svg className="action-icon" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M5 7h14M9 7V4h6v3M7 7l.8 13h8.4L17 7M10 11v5M14 11v5" />
  </svg>
);

const SaveIcon = () => (
  <svg className="action-icon" viewBox="0 0 24 24" aria-hidden="true">
    <path d="m5 12.5 4.2 4.1L19 7" />
  </svg>
);

const CloseIcon = () => (
  <svg className="action-icon" viewBox="0 0 24 24" aria-hidden="true">
    <path d="m6 6 12 12M18 6 6 18" />
  </svg>
);

const DocumentIcon = () => (
  <svg className="action-icon" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M7 3h7l4 4v14H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z" />
    <path d="M14 3v5h5M9 13h6M9 17h6" />
  </svg>
);

const ClockIcon = () => <svg className="ui-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8"/><path d="M12 7v5l3 2"/></svg>;
const CashIcon = () => <svg className="ui-icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="2"/><path d="M7 9h.01M17 15h.01"/></svg>;
const CartIcon = () => <svg className="ui-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 4h2l2.2 11h10.6l2-8H7"/><circle cx="10" cy="19" r="1"/><circle cx="17" cy="19" r="1"/></svg>;
const CalendarIcon = () => <svg className="ui-icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="5" width="16" height="15" rx="2"/><path d="M8 3v4M16 3v4M4 10h16"/></svg>;
const SearchIcon = () => <svg className="ui-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6"/><path d="m16 16 4 4"/></svg>;
const HistoryIcon = () => <svg className="ui-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.3-5.7L4 8.5"/><path d="M4 4v4.5h4.5M12 8v5l3 2"/></svg>;
const MenuIcon = () => <svg className="ui-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4v16M8 6v12M12 8v8M16 6v12M20 4v16"/></svg>;
const GripIcon = () => <svg className="ui-icon grip-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="8" cy="6" r="1"/><circle cx="16" cy="6" r="1"/><circle cx="8" cy="12" r="1"/><circle cx="16" cy="12" r="1"/><circle cx="8" cy="18" r="1"/><circle cx="16" cy="18" r="1"/></svg>;

function App() {
  const [cajero, setCajero] = useState('');
  const [fondoInicial, setFondoInicial] = useState('');
  const [turnoAbierto, setTurnoAbierto] = useState(localStorage.getItem('turnoAbierto') === 'true');  const [metodoPago, setMetodoPago] = useState('EFECTIVO');
  const [referenciaYape, setReferenciaYape] = useState('');
  const [historial, setHistorial] = useState([]);
  const [productos, setProductos] = useState([]);
  const [ventasTurno, setVentasTurno] = useState([]);
  const [carrito, setCarrito] = useState(() => {
  const carritoGuardado = localStorage.getItem('carrito');
  return carritoGuardado ? JSON.parse(carritoGuardado) : [];
});
// Guardar el carrito en la memoria local cada vez que cambie
  useEffect(() => {
    localStorage.setItem('carrito', JSON.stringify(carrito));
  }, [carrito]);

  // Recuperar las ventas del turno desde la nube si hay un turno abierto
  useEffect(() => {
    if (turnoAbierto) {
      cargarVentasTurno();
    }
  }, [turnoAbierto]);
  const [mensaje, setMensaje] = useState('');
  const [confirmacion, setConfirmacion] = useState(null);
  
  // Estados para Cierre de Caja
  const [modalCierreAbierto, setModalCierreAbierto] = useState(false);
  const [efectivoDeclarado, setEfectivoDeclarado] = useState('');
  const [justificacion, setJustificacion] = useState('');

  // Estados de la Interfaz
  const [vistaActual, setVistaActual] = useState('CAJA');
  const [drawerTicketAbierto, setDrawerTicketAbierto] = useState(false);

  // Estados Carta (Edición y Orden)
  const [nuevoProductoNombre, setNuevoProductoNombre] = useState('');
  const [nuevoProductoPrecio, setNuevoProductoPrecio] = useState('');
  const [modalProductoAbierto, setModalProductoAbierto] = useState(false);
  const [productoEditando, setProductoEditando] = useState(null);
  const [precioEditado, setPrecioEditado] = useState('');
  const [nombreEditado, setNombreEditado] = useState('');
  const [dragItemIndex, setDragItemIndex] = useState(null);
  const [dragOverItemIndex, setDragOverItemIndex] = useState(null);
  const longPressTimer = useRef(null);
  const ordenArrastreRef = useRef({ origen: null, destino: null });

  // Estados Historial (Filtros)
  const [filtroCajero, setFiltroCajero] = useState('');
  const [filtroFecha, setFiltroFecha] = useState('');
  const [ordenGanancias, setOrdenGanancias] = useState('mas_reciente');

  const limpiarFiltrosHistorial = () => {
    setFiltroCajero('');
    setFiltroFecha('');
    setOrdenGanancias('mas_reciente');
  };

  // El backend puede entregar la fecha como ISO con zona, LocalDateTime o fecha simple.
  // La normalizamos a YYYY-MM-DD antes de compararla con el input type="date".
  const obtenerFechaISO = (fecha) => {
    if (!fecha) return '';
    if (typeof fecha === 'string') {
      const coincidencia = fecha.match(/^(\d{4}-\d{2}-\d{2})/);
      if (coincidencia) return coincidencia[1];
    }
    const date = new Date(fecha);
    if (Number.isNaN(date.getTime())) return '';
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  };

  const formatearFechaHistorial = (fecha) => {
    const fechaISO = obtenerFechaISO(fecha);
    if (!fechaISO) return '—';
    const [anio, mes, dia] = fechaISO.split('-');
    return `${dia}/${mes}/${anio}`;
  };

  const formatearHoraVenta = (venta) => {
    const fecha = venta.fechaVenta ?? venta.fechaHora ?? venta.fecha ?? venta.fechaRegistro ?? venta.fechaCreacion ?? venta.createdAt ?? venta.hora;
    if (!fecha) return 'Reciente';
    if (typeof fecha === 'string' && /^\d{1,2}:\d{2}/.test(fecha)) return fecha;
    const date = new Date(fecha);
    if (Number.isNaN(date.getTime())) return 'Reciente';
    return new Intl.DateTimeFormat('es-PE', { hour: 'numeric', minute: '2-digit', hour12: true }).format(date);
  };

  useEffect(() => { cargarProductos(); }, []);
  useEffect(() => { if (vistaActual === 'HISTORIAL') cargarHistorial(); }, [vistaActual]);

  const cargarProductos = async () => {
    try {
      const res = await fetch('https://puerto-mori-backend-lechedetigre-production.up.railway.app/api/productos');
      if (res.ok) setProductos(await res.json());
    } catch (err) { console.error(err); }
  };

  const cargarVentasTurno = async () => {
    try {
      const res = await fetch('https://puerto-mori-backend-lechedetigre-production.up.railway.app/api/ventas/turno-actual');
      if (res.ok) {
        const data = await res.json();
        const ventasConDetalles = await Promise.all(data.map(async (venta) => {
          if (Array.isArray(venta.detalles)) return venta;
          try {
            const detalleRes = await fetch(`https://puerto-mori-backend-lechedetigre-production.up.railway.app/api/ventas/${venta.id}/detalles`);
            return detalleRes.ok ? { ...venta, detalles: await detalleRes.json() } : venta;
          } catch (err) { return venta; }
        }));
        setVentasTurno(ventasConDetalles.sort((a, b) => b.id - a.id));
      }
    } catch (err) {}
  };

  const cargarHistorial = async () => {
    try {
      const res = await fetch('https://puerto-mori-backend-lechedetigre-production.up.railway.app/api/caja/historial');
      if (res.ok) {
        const data = await res.json();
        setHistorial(data);
      }
    } catch (err) {}
  };

  const mostrarAvisoCorto = (msg) => {
    setMensaje(msg);
    setTimeout(() => setMensaje(''), 3000);
  };

  const pedirConfirmacion = (titulo, mensaje, accion, etiqueta = 'Confirmar', esPeligrosa = false) => {
    setConfirmacion({ titulo, mensaje, accion, etiqueta, esPeligrosa });
  };

  // --- FUNCIONES DE CAJA Y VENTAS ---
  const handleAbrirCaja = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('https://puerto-mori-backend-lechedetigre-production.up.railway.app/api/caja/abrir', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cajeroNombre: cajero, fondoInicial: parseFloat(fondoInicial) })
      });
      if (res.ok) {
        setTurnoAbierto(true);
        localStorage.setItem('turnoAbierto', 'true');
        cargarVentasTurno();
        mostrarAvisoCorto('Turno abierto correctamente');
      } else {
        alert(`Aviso: ${await res.text()}`);
      }
    } catch (err) { alert('Error de red.'); }
  };

  const handleCerrarCaja = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('https://puerto-mori-backend-lechedetigre-production.up.railway.app/api/caja/cerrar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ efectivoDeclarado: parseFloat(efectivoDeclarado || 0), justificacionDescuadre: justificacion })
      });
      if (res.ok) {
        const data = await res.json();
        // ORDEN CRÍTICO de limpieza (evita race conditions)
        setTurnoAbierto(false);
        localStorage.removeItem('turnoAbierto');
        localStorage.removeItem('carrito');
        setCarrito([]);
        setModalCierreAbierto(false);
        setVentasTurno([]);
        setVistaActual('HISTORIAL');
        mostrarAvisoCorto('Caja cerrada. Descargando reporte...');
        
        const pdfRes = await fetch(`https://puerto-mori-backend-lechedetigre-production.up.railway.app/api/caja/reporte-pdf/${data.id}`);
        const blob = await pdfRes.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `cierre_caja_${data.id}.pdf`;
        document.body.appendChild(a);
        a.click();
        a.remove();
      } else { alert('Error al cerrar caja'); }
    } catch (err) { alert('Error de red al cerrar caja.'); }
  };

  const handleRegistrarVenta = async () => {
    if(carrito.length === 0) return;
    
    const detallesVenta = carrito.map(item => ({ 
      productoId: item.productoId, 
      cantidad: item.cantidad, 
      precioUnitario: item.precioUnitario 
    }));
    
    try {
      const res = await fetch('https://puerto-mori-backend-lechedetigre-production.up.railway.app/api/ventas/registrar', { 
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          metodoPago,
          referenciaPago: metodoPago === 'YAPE' ? normalizarReferenciaYape(referenciaYape) : null,
          detalles: detallesVenta
        })
      });
      
      if (res.ok) {
        // 1. Limpiamos la memoria local a la fuerza
        localStorage.removeItem('carrito');
        // 2. Vaciamos el carrito en la pantalla
        setCarrito([]);
        // 3. Reiniciamos los demás valores
        setMetodoPago('EFECTIVO');
        setReferenciaYape('');
        setDrawerTicketAbierto(false);
        cargarVentasTurno();
        mostrarAvisoCorto('Venta registrada con éxito');
      } else { 
        mostrarAvisoCorto('No se pudo registrar la venta. Intenta nuevamente.'); 
      }
    } catch (err) { 
      mostrarAvisoCorto('No hay conexión con el servidor.'); 
    }
  };

  const eliminarVentaDelTurno = async (id) => {
    try {
      const res = await fetch(`https://puerto-mori-backend-lechedetigre-production.up.railway.app/api/ventas/${id}`, { method: 'DELETE' });
      if (res.ok) { mostrarAvisoCorto('Venta anulada.'); cargarVentasTurno(); }
    } catch (err) {}
  };

  const cargarVentaParaEditar = async (venta) => {
    try {
      const res = await fetch(`https://puerto-mori-backend-lechedetigre-production.up.railway.app/api/ventas/${venta.id}/detalles`);
      if (!res.ok) throw new Error("Error");
      const detalles = await res.json();
      const nuevoCarrito = detalles.map(d => ({
        productoId: d.producto ? d.producto.id : (Date.now()),
        nombre: d.producto ? d.producto.nombre : d.nombreManual,
        cantidad: d.cantidad,
        precioUnitario: d.precioUnitario
      }));
      setCarrito(nuevoCarrito);
      setMetodoPago(venta.metodoPago);
      await fetch(`https://puerto-mori-backend-lechedetigre-production.up.railway.app/api/ventas/${venta.id}`, { method: 'DELETE' });
      cargarVentasTurno();
      setDrawerTicketAbierto(true);
    } catch (err) { alert('Error al cargar la venta.'); }
  };

  // --- FUNCIONES CARRITO ---
  const agregarAlCarrito = (prod) => {
    setCarrito((prevCarrito) => {
      const existe = prevCarrito.find(item => item.productoId === prod.id);
      
      if (existe) {
        // Si existe, le sumamos 1 a la cantidad del carrito más reciente
        return prevCarrito.map(item => 
          item.productoId === prod.id ? { ...item, cantidad: item.cantidad + 1 } : item
        );
      } else {
        // Si no existe, lo agregamos al final del carrito más reciente
        return [...prevCarrito, { 
          productoId: prod.id, 
          nombre: prod.nombre, 
          cantidad: 1, 
          precioUnitario: prod.precio 
        }];
      }
    });
  };
  const cambiarCantidad = (id, delta) => setCarrito(prevCarrito => prevCarrito.map(item => item.productoId === id ? { ...item, cantidad: item.cantidad + delta } : item).filter(i => i.cantidad > 0));
  const eliminarDelCarrito = (id) => setCarrito(prevCarrito => prevCarrito.filter(item => item.productoId !== id));
  const calcularTotalCarrito = () => carrito.reduce((acc, item) => acc + (item.precioUnitario * item.cantidad), 0).toFixed(2);
  const cantidadItemsCarrito = () => carrito.reduce((acc, item) => acc + item.cantidad, 0);
  // El backend de pruebas exige cuatro dígitos para Yape; la entrada sigue siendo libre.
  const normalizarReferenciaYape = (referencia) => referencia.replace(/\D/g, '').slice(-4).padStart(4, '0');

  // --- FUNCIONES CARTA (Gestión) ---
  const nombreProductoExiste = (nombre, excluirId = null) => {
    const normalizado = nombre.trim().toLocaleLowerCase();
    return normalizado && productos.some(p => p.id !== excluirId && p.nombre.trim().toLocaleLowerCase() === normalizado);
  };

  const handleCrearProducto = async (e) => {
    e.preventDefault();
    if (nombreProductoExiste(nuevoProductoNombre)) {
      mostrarAvisoCorto('Ya existe un producto con ese nombre.');
      return false;
    }
    try {
      const res = await fetch('https://puerto-mori-backend-lechedetigre-production.up.railway.app/api/productos', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ nombre: nuevoProductoNombre, precio: parseFloat(nuevoProductoPrecio) }) });
      if (res.ok) { setNuevoProductoNombre(''); setNuevoProductoPrecio(''); cargarProductos(); mostrarAvisoCorto('Producto guardado'); return true; }
    } catch (error) {}
    return false;
  };
  const guardarEdicionProducto = async (id) => {
    if (nombreProductoExiste(nombreEditado, id)) {
      mostrarAvisoCorto('Ya existe un producto con ese nombre.');
      return;
    }
    try {
      const res = await fetch(`https://puerto-mori-backend-lechedetigre-production.up.railway.app/api/productos/${id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ nombre: nombreEditado, precio: parseFloat(precioEditado) }) });
      if (res.ok) { setProductoEditando(null); cargarProductos(); mostrarAvisoCorto('Actualizado'); }
    } catch (error) {}
  };
  const eliminarProducto = async (id) => {
    try {
      const res = await fetch(`https://puerto-mori-backend-lechedetigre-production.up.railway.app/api/productos/${id}`, { method: 'DELETE' });
      if (res.ok) { cargarProductos(); mostrarAvisoCorto('Eliminado'); }
    } catch (error) {}
  };
  const limpiarOrdenArrastre = () => {
    if (longPressTimer.current) clearTimeout(longPressTimer.current);
    longPressTimer.current = null;
    ordenArrastreRef.current = { origen: null, destino: null };
    setDragItemIndex(null);
    setDragOverItemIndex(null);
  };

  const finalizarOrdenArrastre = async () => {
    const { origen, destino } = ordenArrastreRef.current;
    if (origen !== null && destino !== null && origen !== destino) {
      const nuevosProductos = [...productos];
      const itemArrastrado = nuevosProductos[origen];
      nuevosProductos.splice(origen, 1);
      nuevosProductos.splice(destino, 0, itemArrastrado);
      setProductos(nuevosProductos);
      try {
        await fetch('https://puerto-mori-backend-lechedetigre-production.up.railway.app/api/productos/actualizar-orden', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(nuevosProductos.map((p, i) => ({ id: p.id, orden: i }))) });
      } catch (err) {}
    }
    limpiarOrdenArrastre();
  };

  const iniciarPresionOrden = (e, index) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    e.preventDefault();
    const handle = e.currentTarget;
    const pointerId = e.pointerId;
    longPressTimer.current = setTimeout(() => {
      ordenArrastreRef.current = { origen: index, destino: index };
      setDragItemIndex(index);
      setDragOverItemIndex(index);
      try { handle.setPointerCapture(pointerId); } catch (err) {}
      if (navigator.vibrate) navigator.vibrate(25);
    }, 350);
  };

  const moverOrdenArrastre = (e) => {
    if (ordenArrastreRef.current.origen === null) return;
    e.preventDefault();
    const destino = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-product-index]');
    if (!destino) return;
    const index = Number(destino.dataset.productIndex);
    if (Number.isNaN(index)) return;
    ordenArrastreRef.current.destino = index;
    setDragOverItemIndex(index);
  };

  const terminarPresionOrden = () => {
    if (ordenArrastreRef.current.origen !== null) finalizarOrdenArrastre();
    else limpiarOrdenArrastre();
  };

  // --- FILTRADO HISTORIAL ---
  let turnosFiltrados = historial.filter(turno => {
    const coincideCajero = (turno.cajeroNombre || '').toLowerCase().includes(filtroCajero.trim().toLowerCase());
    const coincideFecha = !filtroFecha || obtenerFechaISO(turno.fechaCierre || turno.fechaApertura) === filtroFecha;
    return coincideCajero && coincideFecha;
  }).sort((a, b) => {
    if (ordenGanancias === 'mayor_ganancia') return (b.ventaTotalGeneral || 0) - (a.ventaTotalGeneral || 0);
    if (ordenGanancias === 'menor_ganancia') return (a.ventaTotalGeneral || 0) - (b.ventaTotalGeneral || 0);
    return b.id - a.id;
  });

  return (
    <div className="app-container">
      <div className="phone-frame">
        
        {/* TOP BAR */}
        <div className={`header ${turnoAbierto ? 'header-app' : 'header-login'}`}>
          {turnoAbierto ? (
            <div className="header-logo">
              <div className="brand-mark-frame" aria-hidden="true">
                <img src="/puerto-mori-emblem.png" alt="" />
              </div>
              <div className="logo-text">
                <div className="brand-name">CEVICHERÍA PUERTO MORI</div>
                <div className="brand-subtitle">Venta de Leche de Tigre</div>
              </div>
            </div>
          ) : (
            <div className="welcome-brand">
              <div className="welcome-brand-name">Cevichería Puerto Mori</div>
              <div className="welcome-brand-subtitle">Venta de Leche de Tigre</div>
            </div>
          )}
          {turnoAbierto && (
            <button className="close-shift-btn" onClick={() => setModalCierreAbierto(true)}>
              Cerrar Turno
            </button>
          )}
        </div>

        {/* TOAST NOTIFICATION */}
        {mensaje && (
          <div className="toast-notification">
            {mensaje}
          </div>
        )}

        {/* MODAL DE CIERRE DE CAJA */}
        {modalCierreAbierto && (
          <div className="modal-overlay">
            <div className="modal-content">
              <h3 className="modal-title">Cerrar Turno</h3>
              <p className="modal-subtitle">Verifica el efectivo en la gaveta antes de cerrar</p>
              <form onSubmit={handleCerrarCaja}>
                <div className="form-group">
                  <label className="form-label">Efectivo en Gaveta (S/.)</label>
                  <input 
                    type="number" 
                    step="0.01" 
                    value={efectivoDeclarado} 
                    onChange={(e) => setEfectivoDeclarado(e.target.value)} 
                    required 
                    className="form-input"
                    placeholder="0.00"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Justificación (si hay descuadre)</label>
                  <input 
                    type="text" 
                    placeholder="Ej. Pago a proveedor, rotura..." 
                    value={justificacion} 
                    onChange={(e) => setJustificacion(e.target.value)} 
                    className="form-input"
                  />
                </div>
                <div className="modal-actions">
                  <button type="button" className="btn btn-secondary" onClick={() => setModalCierreAbierto(false)}>
                    Cancelar
                  </button>
                  <button type="submit" className="btn btn-danger">
                    Confirmar Cierre
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {modalProductoAbierto && (
          <div className="modal-overlay product-modal-overlay" onClick={() => setModalProductoAbierto(false)}>
            <div className="modal-content product-modal" onClick={(e) => e.stopPropagation()}>
              <h3 className="modal-title">Agregar producto</h3>
              <p className="modal-subtitle">Completa los datos para añadirlo a la carta</p>
              <form onSubmit={async (e) => { if (await handleCrearProducto(e)) setModalProductoAbierto(false); }}>
                <div className="form-group">
                  <label className="form-label">Nombre del producto</label>
                  <input type="text" placeholder="Ej. Leche de Tigre (S/ 10)" value={nuevoProductoNombre} onChange={(e) => setNuevoProductoNombre(e.target.value)} className="form-input" required autoFocus />
                  {nombreProductoExiste(nuevoProductoNombre) && <small className="field-error">Ese nombre ya está en la carta.</small>}
                </div>
                <div className="form-group">
                  <label className="form-label">Precio (S/)</label>
                  <input type="number" step="0.10" placeholder="Ej. 10.00" value={nuevoProductoPrecio} onChange={(e) => setNuevoProductoPrecio(e.target.value)} className="form-input" required />
                </div>
                <div className="modal-actions">
                  <button type="button" className="btn btn-secondary" onClick={() => setModalProductoAbierto(false)}>Cancelar</button>
                  <button type="submit" className="btn btn-primary" disabled={nombreProductoExiste(nuevoProductoNombre)}>Agregar</button>
                </div>
              </form>
            </div>
          </div>
        )}

        {confirmacion && (
          <div className="modal-overlay confirmation-overlay" onClick={() => setConfirmacion(null)}>
            <div className="modal-content confirmation-modal" onClick={(e) => e.stopPropagation()}>
              <h3 className="modal-title">{confirmacion.titulo}</h3>
              <p className="modal-subtitle">{confirmacion.mensaje}</p>
              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setConfirmacion(null)}>Cancelar</button>
                <button type="button" className={`btn ${confirmacion.esPeligrosa ? 'btn-danger' : 'btn-primary'}`} onClick={() => { const accion = confirmacion.accion; setConfirmacion(null); accion(); }}>{confirmacion.etiqueta}</button>
              </div>
            </div>
          </div>
        )}

        {/* CUERPO PRINCIPAL */}
        <div className={`main-content ${!turnoAbierto ? 'opening-shift' : ''}`}>
          
          {!turnoAbierto ? (
            <div className="login-container">
              <div className="login-card">
                <div className="login-brand-logo">
                  <img src="/puerto-mori-emblem.png" alt="Logo de Puerto Mori" />
                </div>
                <h2 className="login-title">Abrir Turno</h2>
                <p className="login-subtitle">Ingresa tus datos para comenzar</p>
                <form onSubmit={handleAbrirCaja}>
                  <div className="form-group">
                    <label className="form-label">Nombre del Cajero</label>
                    <input 
                      type="text" 
                      value={cajero} 
                      onChange={(e) => setCajero(e.target.value)} 
                      required 
                      className="form-input"
                      placeholder="Tu nombre"
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Fondo Inicial (S/.)</label>
                    <input 
                      type="number" 
                      step="0.01" 
                      value={fondoInicial} 
                      onChange={(e) => setFondoInicial(e.target.value)} 
                      required 
                      className="form-input"
                      placeholder="0.00"
                    />
                  </div>
                  <button type="submit" className="btn btn-primary btn-lg">
                    Ingresar a Caja
                  </button>
                </form>
              </div>
            </div>
          ) : (
            <>
              {vistaActual === 'CAJA' && (
                <>
                  <div className="section-header cash-products-heading">
                    <h3>Carta del Día</h3>
                    <p>Selecciona productos para agregar al ticket</p>
                  </div>
                  <div className="products-grid cash-products-grid">
                    {productos.map(prod => (
                      <button key={prod.id} type="button" className="product-card" onClick={() => agregarAlCarrito(prod)}>
                        <div className="product-name">{prod.nombre}</div>
                        <div className="product-price">S/ {prod.precio.toFixed(2)}</div>
                      </button>
                    ))}
                  </div>
                  <div className="section-header sales-heading sales-heading-after-products">
                    <h3>Ventas del Turno</h3>
                    <p>Listado de ventas realizadas</p>
                  </div>
                  {ventasTurno.length === 0 ? (
                    <div className="empty-state">
                      <p>Sin ventas aún</p>
                    </div>
                  ) : (
                    <div className="sales-list">
                    {ventasTurno.map((v, index) => (
                      <div key={v.id} className="sale-item">
                        <div className="sale-col-left">
                          <div className="sale-id">Venta #{ventasTurno.length - index}</div>
                          <div className="sale-time"><ClockIcon /> {formatearHoraVenta(v)}</div>
                          <div className="sale-method-badge">
                            Método: {v.metodoPago}
                            {v.metodoPago === 'YAPE' ? <img className="yape-logo" src="/yape-logo.png" alt="Yape" /> : <CashIcon />}
                          </div>
                        </div>
                        <div className="sale-col-center">
                          <div className="sale-items-count">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{marginRight: '4px'}}><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path><line x1="3" y1="6" x2="21" y2="6"></line><path d="M16 10a4 4 0 0 1-8 0"></path></svg>
                            {v.detalles ? v.detalles.reduce((acc, det) => acc + det.cantidad, 0) : '0'} Productos
                          </div>
                          <div className="sale-total-amount">
                            S/ {v.total?.toFixed(2)}
                          </div>
                        </div>
                        <div className="sale-actions">
                          <button 
                            className="icon-btn edit-btn"
                            onClick={() => pedirConfirmacion('Editar', 'La venta actual se anulará y sus productos volverán al ticket.', () => cargarVentaParaEditar(v), 'Editar')}
                            title="Editar"
                          >
                            <EditIcon />
                          </button>
                          <button 
                            className="icon-btn delete-btn"
                            onClick={() => pedirConfirmacion('Anular venta', 'Esta acción retirará el ingreso de esta venta.', () => eliminarVentaDelTurno(v.id), 'Anular', true)}
                            title="Anular"
                          >
                            <DeleteIcon />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                  )}
                </>
              )}

              {vistaActual === 'HISTORIAL' && (
                <div className="historial-section">
                  <div className="section-header">
                    <h3>Historial de Turnos</h3>
                  </div>
                  
                  <div className="filters-container">
                    <div className="search-filter-field">
                      <SearchIcon />
                      <input 
                        type="text" 
                        placeholder="Buscar cajero..." 
                        value={filtroCajero} 
                        onChange={(e) => setFiltroCajero(e.target.value)} 
                        className="filter-input"
                      />
                    </div>
                    <div className="filters-row">
                      <div className="date-filter-field">
                        <input 
                          type="date" 
                          value={filtroFecha} 
                          onChange={(e) => setFiltroFecha(e.target.value)} 
                          className="filter-input"
                          aria-label="Filtrar por fecha"
                        />
                        <button type="button" className="date-picker-button" aria-label="Abrir calendario" onClick={(e) => e.currentTarget.parentElement.querySelector('input')?.showPicker?.()}><CalendarIcon /></button>
                      </div>
                      <select 
                        value={ordenGanancias} 
                        onChange={(e) => setOrdenGanancias(e.target.value)} 
                        className="filter-select"
                      >
                        <option value="mas_reciente">Reciente</option>
                        <option value="mayor_ganancia">+ Ganancia</option>
                        <option value="menor_ganancia">- Ganancia</option>
                      </select>
                    </div>
                    <button
                      type="button"
                      className="clear-filters-btn"
                      onClick={limpiarFiltrosHistorial}
                      disabled={!filtroCajero && !filtroFecha && ordenGanancias === 'mas_reciente'}
                    >
                      Limpiar filtros
                    </button>
                  </div>

                  {turnosFiltrados.length === 0 ? (
                    <div className="empty-state">
                      <p>{historial.length ? 'No hay turnos con estos filtros' : 'No hay registros'}</p>
                      {historial.length > 0 && <button type="button" className="empty-state-action" onClick={limpiarFiltrosHistorial}>Ver todos los turnos</button>}
                    </div>
                  ) : (
                    <div className="shifts-list">
                      {turnosFiltrados.map((turno) => (
                        <div key={turno.id} className="shift-card">
                          <div className="shift-header">
                            <div className="shift-title">Turno #{turno.id}</div>
                            <button 
                              className="icon-btn pdf-btn"
                              onClick={() => window.open(`https://puerto-mori-backend-lechedetigre-production.up.railway.app/api/caja/reporte-pdf/${turno.id}`, '_blank')}
                              title="Ver detalle del turno"
                              aria-label={`Ver detalle del turno ${turno.id}`}
                            >
                              <DocumentIcon />
                            </button>
                          </div>
                          <div className="shift-details">
                            <div className="shift-row shift-cashier">
                              <span className="shift-label">Cajero</span>
                              <span className="shift-value">{turno.cajeroNombre}</span>
                            </div>
                            <div className="shift-summary">
                              {turno.fechaCierre && (
                                <div className="shift-row">
                                <span className="shift-label">Fecha</span>
                                <span className="shift-value">{formatearFechaHistorial(turno.fechaCierre)}</span>
                                </div>
                              )}
                              <div className="shift-row shift-total">
                                <span className="shift-label">Total</span>
                                <span className="shift-value amount">S/ {turno.ventaTotalGeneral?.toFixed(2) || '0.00'}</span>
                              </div>
                            </div>
                            {turno.justificacionDescuadre && (
                              <div className="shift-row alert">
                                <span className="shift-label">Descuadre</span>
                                <span className="shift-value">{turno.justificacionDescuadre}</span>
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {vistaActual === 'MENU' && (
                <div className="menu-section">
                  <div className="section-header menu-heading">
                    <h3>Productos de la Carta</h3>
                    <p>Administra el orden y los precios</p>
                  </div>

                 <div className="products-list">
                    {productos.map((p, index) => (
                      <div 
                        key={p.id} 
                        data-product-index={index}
                        className={`product-list-item ${dragOverItemIndex === index ? 'drag-over' : ''} ${dragItemIndex === index ? 'dragging' : ''}`}
                      >
                        {productoEditando === p.id ? (
                          <div className="product-edit-panel">
                            <div className="product-edit-summary">
                              <div className="product-drag-handle" aria-hidden="true"><GripIcon /></div>
                              <span>{p.nombre}</span>
                              <strong className="edit-current-price">S/ {p.precio.toFixed(2)}</strong>
                            </div>
                            <label>Nombre del producto</label>
                            <div className="validated-input">
                              <input type="text" value={nombreEditado} onChange={(e) => setNombreEditado(e.target.value)} className="form-input" />
                              <span className={nombreProductoExiste(nombreEditado, p.id) ? 'invalid' : 'valid'}>
                                {nombreProductoExiste(nombreEditado, p.id) 
                                  ? <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="validation-icon"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                                  : <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="validation-icon"><polyline points="20 6 9 17 4 12"></polyline></svg>
                                }
                              </span>
                            </div>
                            {nombreProductoExiste(nombreEditado, p.id) && <small className="field-error">Ese nombre ya está en la carta.</small>}
                            <label>Precio (S/)</label>
                            <input type="number" step="0.10" value={precioEditado} onChange={(e) => setPrecioEditado(e.target.value)} className="form-input" />
                            <div className="product-edit-actions">
                              <button type="button" className="btn btn-secondary" onClick={() => setProductoEditando(null)}>Cancelar</button>
                              <button type="button" className="btn btn-primary" disabled={nombreProductoExiste(nombreEditado, p.id)} onClick={() => guardarEdicionProducto(p.id)}>Guardar cambios</button>
                            </div>
                          </div>
                        ) : (
                          <>
                            <div
                              className="product-drag-handle"
                              onPointerDown={(e) => iniciarPresionOrden(e, index)}
                              onPointerMove={moverOrdenArrastre}
                              onPointerUp={terminarPresionOrden}
                              onPointerCancel={limpiarOrdenArrastre}
                              title="Mantén presionado y arrastra para cambiar el orden"
                              aria-label={`Mover ${p.nombre}`}
                            >
                              <GripIcon />
                            </div>
                            <div className="product-info-stacked">
                              <span className="product-name">{p.nombre}</span>
                              <span className="product-price">S/ {p.precio.toFixed(2)}</span>
                            </div>
                            <div className="product-actions-stacked">
                              <button 
                                onClick={() => { setProductoEditando(p.id); setNombreEditado(p.nombre); setPrecioEditado(p.precio); }} 
                                className="icon-btn edit-btn"
                              >
                                <EditIcon />
                              </button>
                              <button 
                              onClick={() => pedirConfirmacion('Eliminar producto', `¿Deseas eliminar “${p.nombre}” de la carta?`, () => eliminarProducto(p.id), 'Eliminar', true)}
                                className="icon-btn delete-btn"
                              >
                                <DeleteIcon />
                              </button>
                            </div>
                          </>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* FLOATING CART & DRAWER */}
        {turnoAbierto && (
          <>
            {vistaActual === 'CAJA' && (
              <div 
                className="floating-cart"
                onClick={() => setDrawerTicketAbierto(true)}
              >
                <div className="cart-info">
                  <span className="cart-items"><CartIcon /> {cantidadItemsCarrito()} items</span>
                  <span className="cart-total">S/ {calcularTotalCarrito()}</span>
                </div>
                <div className="cart-action">Ver Ticket</div>
              </div>
            )}
            {vistaActual === 'MENU' && (
              <button type="button" className="menu-add-float" onClick={() => setModalProductoAbierto(true)}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="add-icon"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                <span className="add-text">Agregar producto</span>
              </button>
            )}

            {/* TICKET DRAWER */}
            {drawerTicketAbierto && <>
            <div className="ticket-drawer open">
              <div className="drawer-header">
                <h3 className="drawer-title">Ticket Actual</h3>
                <button 
                  className="close-drawer-btn"
                  onClick={() => setDrawerTicketAbierto(false)}
                >
                  ✕
                </button>
              </div>

              <div className="drawer-content">
                {carrito.length === 0 ? (
                  <div className="empty-state">
                    <p>El ticket está vacío</p>
                  </div>
                ) : (
                  <div className="cart-items-list">
                    {carrito.map((item, idx) => (
                      <div key={idx} className="cart-item">
                        <div className="item-details">
                          <div className="item-name">{item.nombre}</div>
                          <div className="item-price">S/ {(item.precioUnitario * item.cantidad).toFixed(2)}</div>
                        </div>
                        <div className="item-controls">
                          <button 
                            className="qty-btn"
                            onClick={() => cambiarCantidad(item.productoId, -1)}
                          >
                            −
                          </button>
                          <span className="qty-display">{item.cantidad}</span>
                          <button 
                            className="qty-btn"
                            onClick={() => cambiarCantidad(item.productoId, 1)}
                          >
                            +
                          </button>
                          <button 
                            className="remove-btn"
                            onClick={() => eliminarDelCarrito(item.productoId)}
                          >
                            ✕
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="drawer-footer">
                <div className="payment-methods">
                  <button 
                    className={`payment-btn ${metodoPago === 'EFECTIVO' ? 'active' : ''}`}
                    onClick={() => setMetodoPago('EFECTIVO')}
                  >
                    <CashIcon /> Efectivo
                  </button>
                  <button 
                    className={`payment-btn yape ${metodoPago === 'YAPE' ? 'active' : ''}`}
                    onClick={() => setMetodoPago('YAPE')}
                  >
                    <img className="payment-yape-logo" src="/yape-logo.png" alt="" /> Yape
                  </button>
                </div>
                
                {metodoPago === 'YAPE' && (
                  <input 
                    type="text" 
                    placeholder="Últimos 4 dígitos (Opcional)" 
                    value={referenciaYape} 
                    onChange={(e) => setReferenciaYape(e.target.value)} 
                    className="form-input"
                  />
                )}

                <button 
                  onClick={handleRegistrarVenta} 
                  className={`btn btn-checkout ${carrito.length > 0 ? 'active' : 'disabled'}`}
                  disabled={carrito.length === 0}
                >
                  COBRAR S/ {calcularTotalCarrito()}
                </button>
              </div>
            </div>

            <div className="drawer-overlay" onClick={() => setDrawerTicketAbierto(false)}></div>
            </>}
          </>
        )}

        {/* BOTTOM NAVIGATION */}
        {turnoAbierto && (
          <div className="bottom-nav">
            <button 
              className={`nav-item ${vistaActual === 'CAJA' ? 'active' : ''}`}
              onClick={() => {setVistaActual('CAJA'); setDrawerTicketAbierto(false);}}
            >
              <span className="nav-icon"><CashIcon /></span>
              <span className="nav-label">Caja</span>
            </button>
            <button 
              className={`nav-item ${vistaActual === 'HISTORIAL' ? 'active' : ''}`}
              onClick={() => {setVistaActual('HISTORIAL'); setDrawerTicketAbierto(false);}}
            >
              <span className="nav-icon"><HistoryIcon /></span>
              <span className="nav-label">Historial</span>
            </button>
            <button 
              className={`nav-item ${vistaActual === 'MENU' ? 'active' : ''}`}
              onClick={() => {setVistaActual('MENU'); setDrawerTicketAbierto(false);}}
            >
              <span className="nav-icon"><MenuIcon /></span>
              <span className="nav-label">Carta</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;

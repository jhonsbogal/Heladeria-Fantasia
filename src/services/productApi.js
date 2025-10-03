import { supabase } from '../supabaseClient';

const PRODUCTS_TABLE = 'productos';
const COSTO_VIEW = 'v_costo_producto';
const RENTABILIDAD_VIEW = 'v_rentabilidad_producto';
const CALORIAS_VIEW = 'v_calorias_producto';

export async function getSimpleProducts() {
  const { data, error } = await supabase
    .from(PRODUCTS_TABLE)
    .select('id, nombre, precio_publico, tipo, volumen_onzas');
  if (error) throw new Error(error.message);
  return data;
}

export async function getProductsWithCost() {
  const { data, error } = await supabase
    .from(PRODUCTS_TABLE)
    .select(`
      id,
      nombre,
      precio_publico,
      tipo,
      volumen_onzas,
      ${COSTO_VIEW} (costo) // Selecciona el campo 'costo' de la vista
    `);

  if (error) throw new Error(error.message);
  return data.map(product => ({
    ...product,
    costo: product[COSTO_VIEW] ? product[COSTO_VIEW].costo : 0
  }));
}


export async function getProductsWithRentability() {
  const { data, error } = await supabase
    .from(PRODUCTS_TABLE)
    .select(`
      id,
      nombre,
      precio_publico,
      tipo,
      volumen_onzas,
      ${RENTABILIDAD_VIEW} (rentabilidad) // Selecciona el campo 'rentabilidad' de la vista
    `);

  if (error) throw new Error(error.message);
  return data.map(product => ({
    ...product,
    rentabilidad: product[RENTABILIDAD_VIEW] ? product[RENTABILIDAD_VIEW].rentabilidad : 0
  }));
}

export async function getProductsWithCalories() {
  const { data, error } = await supabase
    .from(PRODUCTS_TABLE)
    .select(`
      id,
      nombre,
      precio_publico,
      tipo,
      volumen_onzas,
      ${CALORIAS_VIEW} (total_calorias) // Selecciona el campo 'total_calorias' de la vista
    `);
  if (error) throw new Error(error.message);
  return data.map(product => ({
    ...product,
    total_calorias: product[CALORIAS_VIEW] ? product[CALORIAS_VIEW].total_calorias : 0
  }));
}

export async function sellProduct(productId, userId, quantity = 1) {
    const { data: saleData, error: saleError } = await supabase.rpc('vender_producto', {
        p_producto_id: productId,
        p_user_id: userId,
        p_cantidad: quantity 
    });
    if (saleError) {
        throw new Error(saleError.message); 
    }
    return saleData[0];
}
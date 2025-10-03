import { supabase } from '../supabaseClient'; 

export const getAllProducts = async () => {
    const selectQuery = `
        id,
        nombre,
        descripcion,
        precio_publico, 
        tipo,
        vaso,
        volumen_onzas,
        calorias:v_calorias_producto(total_calorias), 
        costo:v_costo_producto(costo),             
        rentabilidad:v_rentabilidad_producto(rentabilidad), 
        ingredientes:producto_ingrediente(
            cantidad,
            ingrediente_id,
            ingrediente:ingredientes(
                nombre, 
                precio,
                calorias 
            ) 
        )
    `;

    const { data, error } = await supabase
        .from('productos')
        .select(selectQuery.trim().replace(/\s+/g, ' ')); 

    if (error) {
        console.error("Error al obtener productos:", error);
        throw error;
    } 

    return data.map(product => ({
        ...product,
        calorias: product.calorias[0]?.total_calorias || 0,
        costo: product.costo[0]?.costo || 0,
        rentabilidad: product.rentabilidad[0]?.rentabilidad || 0,
        ingredientes: product.ingredientes.map(pi => ({
            ingrediente_id: pi.ingrediente_id,
            cantidad: pi.cantidad,
            nombre: pi.ingrediente.nombre,
            precio_unitario: pi.ingrediente.precio,
            calorias_ingrediente: pi.ingrediente.calorias
        }))
    }));
};

export const getProductFinalPrice = async (productId) => {
    const { data: piData, error: piError } = await supabase
        .from('producto_ingrediente')
        .select(`
            cantidad,
            ingrediente:ingredientes(precio) 
        `)
        .eq('producto_id', productId);
    
    if (piError) throw piError;
    
    let costo_ingredientes = piData.reduce((total, pi) => {
        const precioUnitario = pi.ingrediente?.precio || 0;
        return total + (pi.cantidad * precioUnitario);
    }, 0);

    const { data: productData, error: productError } = await supabase
        .from('productos')
        .select('precio_publico')
        .eq('id', productId)
        .single();    
    if (productError) throw productError;

    return (productData.precio_publico || 0) + costo_ingredientes; 
};

export const createProduct = async (productData, ingredientRelations) => {
    const { data: product, error: productError } = await supabase
        .from('productos')
        .insert([productData])
        .select()
        .single();
    
    if (productError) throw productError;
    const relationsToInsert = ingredientRelations.map(rel => ({
        producto_id: product.id,
        ingrediente_id: rel.ingrediente_id,
        cantidad: rel.cantidad
    }));
    
    const { error: relationsError } = await supabase
        .from('producto_ingrediente')
        .insert(relationsToInsert);

    if (relationsError) throw relationsError;
    
    return product;
};

export const updateProduct = async (id, productData, ingredientRelations) => {
    const { error: productError } = await supabase
        .from('productos')
        .update(productData)
        .eq('id', id);
    
    if (productError) throw productError;
    const { error: deleteError } = await supabase
        .from('producto_ingrediente')
        .delete()
        .eq('producto_id', id);
        
    if (deleteError) throw deleteError;
    const relationsToInsert = ingredientRelations.map(rel => ({
        producto_id: id,
        ingrediente_id: rel.ingrediente_id,
        cantidad: rel.cantidad
    }));
    
    const { error: relationsError } = await supabase
        .from('producto_ingrediente')
        .insert(relationsToInsert);

    if (relationsError) throw relationsError;
    
    return { success: true };
};

export const deleteProduct = async (id) => {
    const { error: relationsError } = await supabase
        .from('producto_ingrediente')
        .delete()
        .eq('producto_id', id);
    
    if (relationsError) throw relationsError;

    const { error: productError } = await supabase
        .from('productos')
        .delete()
        .eq('id', id);
    
    if (productError) throw productError;

    return { success: true };
};

export function processSale(saleData) {
    console.log("Procesando venta:", saleData);
    return true;
}
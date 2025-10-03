import { supabase } from '../supabaseClient'; 

export const getAllProducts = async () => {
    const { data, error } = await supabase
        .from('productos')
        .select(`id, nombre, precio_publico, tipo, vaso, volumen_onzas, descripcion, precio_base, calorias, es_vegetariano, es_sano`); 
        
    if (error) {
        console.error("Error al obtener productos:", error);
        throw error; 
    } 
    return data.map(product => ({
        ...product,
        calorias: product.calorias || 0, 
        costo: product.precio_base || 0, 
        rentabilidad: (product.precio_publico - (product.precio_base || 0)) || 0, 
        es_vegetariano: product.es_vegetariano ?? false, 
        es_sano: product.es_sano ?? false, 
        precio_final: product.precio_publico, 
        ingredientes: [] 
    }));
};

export const getProductFinalPrice = async (productId) => {
    const { data, error } = await supabase
        .from('productos')
        .select('precio_publico')
        .eq('id', productId)
        .single();
    
    if (error) throw error;
    
    return data?.precio_publico || 0; 
};

export const createProduct = async (productData, ingredientRelations) => {
    
    const productToInsert = {
        nombre: productData.nombre,
        descripcion: productData.descripcion,
        precio_publico: productData.precio_base, 
        precio_base: productData.precio_base, 
        tipo: productData.tipo,
        vaso: productData.vaso,
        volumen_onzas: productData.volumen_onzas,
        calorias: productData.calorias || 0,
        es_vegetariano: productData.es_vegetariano === 'true', 
        es_sano: productData.es_sano === 'true',
    };
    
    const { data: newProduct, error: productError } = await supabase
        .from('productos')
        .insert([productToInsert])
        .select('id')
        .single(); 
        
    if (productError) {
        console.error('Error al crear el producto:', productError);
        throw productError;
    }
    
    const relationsToInsert = ingredientRelations.map(rel => ({ 
        producto_id: newProduct.id, 
        ...rel 
    }));
    
    if (relationsToInsert.length > 0) {
        const { error: relationsError } = await supabase
            .from('producto_ingrediente')
            .insert(relationsToInsert);
            
        if (relationsError) {
            await supabase.from('productos').delete().eq('id', newProduct.id);
            console.error('Error al insertar relaciones de ingredientes:', relationsError);
            throw relationsError;
        }
    }
    
    return newProduct; 
};

export const updateProduct = async (id, productData, ingredientRelations) => {
    const productToUpdate = {
        ...productData,
        precio_publico: productData.precio_base || productData.precio_publico,
        es_vegetariano: productData.es_vegetariano === 'true', 
        es_sano: productData.es_sano === 'true',
    };

    const { error: productError } = await supabase.from('productos').update(productToUpdate).eq('id', id);
    if (productError) throw productError;
    await supabase.from('producto_ingrediente').delete().eq('producto_id', id);
    const relationsToInsert = ingredientRelations.map(rel => ({ producto_id: id, ...rel }));
        if (relationsToInsert.length > 0) {
            const { error: relationsError } = await supabase.from('producto_ingrediente').insert(relationsToInsert);
            if (relationsError) throw relationsError;
        }
    return { success: true };
};

export const deleteProduct = async (id) => {
    await supabase.from('producto_ingrediente').delete().eq('producto_id', id);
    const { error: productError } = await supabase.from('productos').delete().eq('id', id);
    if (productError) throw productError;

    return { success: true };
};

import { supabase } from '../supabaseClient';

const INGREDIENT_TABLE = 'ingredientes';

export const getAllIngredients = async () => {
    const { data, error } = await supabase
        .from(INGREDIENT_TABLE)
        .select('*')
        .order('nombre', { ascending: true });

    if (error) throw error;
    return data;
};

export const getIngredientById = async (id) => {
    const { data, error } = await supabase
        .from(INGREDIENT_TABLE)
        .select('*')
        .eq('id', id)
        .single();

    if (error) throw error;
    return data;
};

export const getIngredientByName = async (name) => {
    const { data, error } = await supabase
        .from(INGREDIENT_TABLE)
        .select('*')
        .eq('nombre', name)
        .single();

    if (error) throw error;
    return data;
};

export const isIngredientHealthy = async (id) => {
    const { data, error } = await supabase
        .from(INGREDIENT_TABLE)
        .select('es_sano')
        .eq('id', id)
        .single();

    if (error) throw error;
    return data ? data.es_sano : false;
};

export const createIngredient = async (ingredientData) => {
    const { data, error } = await supabase
        .from(INGREDIENT_TABLE)
        .insert([ingredientData])
        .select();

    if (error) throw error;
    return data[0];
};

export const updateIngredient = async (id, updatedFields) => {
    const { data, error } = await supabase
        .from(INGREDIENT_TABLE)
        .update(updatedFields)
        .eq('id', id)
        .select();

    if (error) throw error;
    return data[0];
};

export const deleteIngredient = async (id) => {
    const { error } = await supabase
        .from(INGREDIENT_TABLE)
        .delete()
        .eq('id', id);

    if (error) throw error;
    return { success: true };
};

export const restockIngredient = async (id, newInventory) => {
    const { data, error } = await supabase
        .from(INGREDIENT_TABLE)
        .update({ inventario: newInventory })
        .eq('id', id)
        .select();

    if (error) throw error;
    return data[0];
};

export const renewInventory = async (id) => {
    const { data: ingredient, error: fetchError } = await supabase
        .from(INGREDIENT_TABLE)
        .select('tipo')
        .eq('id', id)
        .single();
    
    if (fetchError) throw fetchError;
    if (!ingredient) throw new Error("Ingrediente no encontrado.");

    
    if (ingredient.tipo === 'complemento') {
        const { data, error } = await supabase
            .from(INGREDIENT_TABLE)
            .update({ inventario: 0 })
            .eq('id', id)
            .select();

        if (error) throw error;
        return data[0];
    }
    
    return ingredient;
};
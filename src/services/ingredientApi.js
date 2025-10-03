import { supabase } from '../supabaseClient';

const INGREDIENTS_TABLE = 'ingredientes';

export async function getIngredients() {
  const { data, error } = await supabase
    .from(INGREDIENTS_TABLE)
    .select('*')
    .order('nombre', { ascending: true }); 
  if (error) throw new Error(error.message);
  return data;
}

export async function createIngredient(newIngredient) {
  const { data, error } = await supabase
    .from(INGREDIENTS_TABLE)
    .insert([newIngredient])
    .select() 
    .single();
  if (error) throw new Error(error.message);
  return data;
}

export async function updateIngredient(id, updates) {
  const { data, error } = await supabase
    .from(INGREDIENTS_TABLE)
    .update(updates)
    .eq('id', id)
    .select()
    .single();
  if (error) throw new Error(error.message);
  return data;
}

export async function deleteIngredient(id) {
  const { error } = await supabase
    .from(INGREDIENTS_TABLE)
    .delete()
    .eq('id', id);
  if (error) throw new Error(error.message);
  return true;
}


export async function restockIngredient(id, quantityToAdd) {
  const { data: current, error: fetchError } = await supabase
    .from(INGREDIENTS_TABLE)
    .select('inventario')
    .eq('id', id)
    .single();
  if (fetchError) throw new Error(fetchError.message);

  const newInventory = current.inventario + quantityToAdd;

  const { data, error: updateError } = await supabase
    .from(INGREDIENTS_TABLE)
    .update({ inventario: newInventory })
    .eq('id', id)
    .select()
    .single();
  if (updateError) throw new Error(updateError.message);
  return data;
}

export async function resetComplementInventory() {
  const { error } = await supabase
    .from(INGREDIENTS_TABLE)
    .update({ inventario: 0 })
    .eq('tipo', 'complemento'); 
  if (error) throw new Error(error.message);
  return true;
}
-- Políticas de seguridad para el bucket 'images-service'
-- Ejecuta esto en el Editor SQL de Supabase

-- 1. Permitir acceso PÚBLICO para ver las imágenes (SELECT)
create policy "Public Access"
on storage.objects for select
using ( bucket_id = 'images-service' );

-- 2. Permitir SUBIR imágenes a cualquier usuario autenticado (INSERT)
create policy "Authenticated Users Upload"
on storage.objects for insert
with check ( bucket_id = 'images-service' and auth.role() = 'authenticated' );

-- 3. (Opcional) Permitir ACTUALIZAR/BORRAR sus propias imágenes
create policy "Users Update Own Images"
on storage.objects for update
using ( bucket_id = 'images-service' and auth.uid() = owner );

create policy "Users Delete Own Images"
on storage.objects for delete
using ( bucket_id = 'images-service' and auth.uid() = owner );

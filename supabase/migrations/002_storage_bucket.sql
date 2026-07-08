-- Storage bucket pro fotky kousků oblečení (public read, protože jde o nesenzitivní obrázky)

insert into storage.buckets (id, name, public)
values ('wardrobe-images', 'wardrobe-images', true)
on conflict (id) do update set public = excluded.public;

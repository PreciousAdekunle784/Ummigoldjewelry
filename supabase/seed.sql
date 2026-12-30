-- SAMPLE DATA for development and preview.
-- The products, prices and stock below are examples, not UMMIGOLD inventory, and every image under
-- /samples is a computer rendering. Replace them in /admin before launch.
-- `supabase db push` does not run this file unless you pass --include-seed.

-- departments and categories come from the migrations
insert into public.collections (slug, name, description, kind, rule, image_path, is_featured, position) values
('gold-jewellery', 'Gold jewellery', 'Pieces where the metal does all the talking.', 'edit', null, '/samples/daughter-chain-3.webp', false, 5),
('diamond-jewellery', 'Diamond jewellery', 'Solitaires, line settings and quiet flashes of light.', 'edit', null, '/samples/first-light-solitaire-3.webp', false, 6),
('gifts', 'To give', 'Pieces that need no sizing, and a few worth asking about.', 'edit', null, '/samples/story-4.webp', false, 7),
('featured', 'The house edit', 'The pieces we would show you first.', 'edit', 'featured', '/samples/medal-pendant-2.webp', false, 8),
('new-arrivals', 'New arrivals', 'The latest pieces to join the collection.', 'edit', 'new', '/samples/morning-bangles-2.webp', false, 9),
('bestsellers', 'Bestsellers', 'The pieces people come back for.', 'edit', 'bestseller', '/samples/hearth-band-2.webp', false, 10);

with p as (insert into public.products (slug,name,tagline,description,status,price,metal,purity,weight_grams,specs,care,is_featured,is_bestseller,created_at) values ('hearth-band','Hearth Band','A wide, domed band with a softened inner edge.','Broad enough to feel like something, rounded enough to forget about. The Hearth Band is domed on the outside and eased on the inside, so it slides over the knuckle and settles.

Wear it alone or as the anchor of a stack.','active',124000,'Yellow gold','18K',6.4,'[{"label": "Width", "value": "5 mm"}, {"label": "Profile", "value": "Domed, comfort fit"}, {"label": "Finish", "value": "High polish"}]','Wipe with a soft, dry cloth after wearing. Store separately from other pieces and remove before swimming or using cleaning products.',true,true,now()-interval '4 days') returning id),
i as (insert into public.product_images (product_id,path,alt,position) select p.id, x.path, x.alt, x.n from p, (values ('/samples/hearth-band-1.webp','Hearth Band, sample rendering, front view',1),('/samples/hearth-band-2.webp','Hearth Band, sample rendering in window light',2),('/samples/hearth-band-3.webp','Hearth Band, sample rendering, close up',3)) x(path,alt,n)),
c as (insert into public.product_collections select p.id, c.id from p, public.collections c where c.slug in ('rings','gold-jewellery'))
insert into public.product_variants (product_id,sku,size,material,price,stock,position) select p.id, x.* from p, (values ('SAMPLE-01-1','5','',null::int,6,1),('SAMPLE-01-2','6','',null::int,4,2),('SAMPLE-01-3','7','',null::int,9,3),('SAMPLE-01-4','8','',null::int,3,4),('SAMPLE-01-5','9','',null::int,0,5)) x(sku,size,material,price,stock,position);

with p as (insert into public.products (slug,name,tagline,description,status,price,metal,purity,weight_grams,specs,care,is_featured,is_bestseller,created_at) values ('inherit-signet','Inherit Signet','A smooth oval face, ready to engrave.','A signet with no crest on it yet. The oval face is left clean for initials, a date or nothing at all.

The shoulders taper into a slim band so it sits low on the hand.','active',148000,'Yellow gold','18K',8.1,'[{"label": "Face", "value": "12 × 10 mm oval"}, {"label": "Band at base", "value": "2.6 mm"}, {"label": "Finish", "value": "High polish"}]','Wipe with a soft, dry cloth after wearing. Store separately from other pieces and remove before swimming or using cleaning products.',true,false,now()-interval '12 days') returning id),
i as (insert into public.product_images (product_id,path,alt,position) select p.id, x.path, x.alt, x.n from p, (values ('/samples/inherit-signet-1.webp','Inherit Signet, sample rendering, front view',1),('/samples/inherit-signet-2.webp','Inherit Signet, sample rendering in window light',2),('/samples/inherit-signet-3.webp','Inherit Signet, sample rendering, close up',3)) x(path,alt,n)),
c as (insert into public.product_collections select p.id, c.id from p, public.collections c where c.slug in ('rings','gold-jewellery','gifts'))
insert into public.product_variants (product_id,sku,size,material,price,stock,position) select p.id, x.* from p, (values ('SAMPLE-02-1','5','',null::int,4,1),('SAMPLE-02-2','6','',null::int,9,2),('SAMPLE-02-3','7','',null::int,3,3),('SAMPLE-02-4','8','',null::int,0,4),('SAMPLE-02-5','9','',null::int,5,5)) x(sku,size,material,price,stock,position);

with p as (insert into public.products (slug,name,tagline,description,status,price,metal,purity,weight_grams,specs,care,is_featured,is_bestseller,created_at) values ('first-light-solitaire','First Light Solitaire','One round brilliant, four fine claws.','A single round brilliant held high in four claws, so light reaches it from every side.

The band is kept deliberately slim. It stacks flush with most straight wedding bands.','active',420000,'Yellow gold','18K',3.2,'[{"label": "Stone", "value": "Round brilliant diamond"}, {"label": "Carat weight", "value": "0.70 ct"}, {"label": "Setting", "value": "Four claw"}, {"label": "Band width", "value": "1.8 mm"}]','Wipe with a soft, dry cloth after wearing. Store separately from other pieces and remove before swimming or using cleaning products.',true,true,now()-interval '20 days') returning id),
i as (insert into public.product_images (product_id,path,alt,position) select p.id, x.path, x.alt, x.n from p, (values ('/samples/first-light-solitaire-1.webp','First Light Solitaire, sample rendering, front view',1),('/samples/first-light-solitaire-2.webp','First Light Solitaire, sample rendering in window light',2),('/samples/first-light-solitaire-3.webp','First Light Solitaire, sample rendering, close up',3)) x(path,alt,n)),
c as (insert into public.product_collections select p.id, c.id from p, public.collections c where c.slug in ('rings','diamond-jewellery'))
insert into public.product_variants (product_id,sku,size,material,price,stock,position) select p.id, x.* from p, (values ('SAMPLE-03-1','5','Yellow gold',null::int,9,1),('SAMPLE-03-2','5','White gold',430000,9,2),('SAMPLE-03-3','6','Yellow gold',null::int,3,3),('SAMPLE-03-4','6','White gold',430000,3,4),('SAMPLE-03-5','7','Yellow gold',null::int,0,5),('SAMPLE-03-6','7','White gold',430000,0,6),('SAMPLE-03-7','8','Yellow gold',null::int,5,7),('SAMPLE-03-8','8','White gold',430000,5,8),('SAMPLE-03-9','9','Yellow gold',null::int,6,9),('SAMPLE-03-10','9','White gold',430000,6,10)) x(sku,size,material,price,stock,position);

with p as (insert into public.products (slug,name,tagline,description,status,price,metal,purity,weight_grams,specs,care,is_featured,is_bestseller,created_at) values ('unbroken-eternity','Unbroken Eternity','Diamonds all the way round.','Twenty-six stones set edge to edge with no start and no finish.

Because the diamonds run the full circle this ring cannot be resized, so please check your size before ordering.','active',365000,'White gold','18K',3.6,'[{"label": "Stones", "value": "26 round brilliant diamonds"}, {"label": "Total carat weight", "value": "1.30 ct"}, {"label": "Resizing", "value": "Not possible"}]','Wipe with a soft, dry cloth after wearing. Store separately from other pieces and remove before swimming or using cleaning products.',false,true,now()-interval '70 days') returning id),
i as (insert into public.product_images (product_id,path,alt,position) select p.id, x.path, x.alt, x.n from p, (values ('/samples/unbroken-eternity-1.webp','Unbroken Eternity, sample rendering, front view',1),('/samples/unbroken-eternity-2.webp','Unbroken Eternity, sample rendering in window light',2),('/samples/unbroken-eternity-3.webp','Unbroken Eternity, sample rendering, close up',3)) x(path,alt,n)),
c as (insert into public.product_collections select p.id, c.id from p, public.collections c where c.slug in ('rings','diamond-jewellery'))
insert into public.product_variants (product_id,sku,size,material,price,stock,position) select p.id, x.* from p, (values ('SAMPLE-04-1','5','',null::int,3,1),('SAMPLE-04-2','6','',null::int,0,2),('SAMPLE-04-3','7','',null::int,5,3),('SAMPLE-04-4','8','',null::int,6,4),('SAMPLE-04-5','9','',null::int,4,5)) x(sku,size,material,price,stock,position);

with p as (insert into public.products (slug,name,tagline,description,status,price,metal,purity,weight_grams,specs,care,is_featured,is_bestseller,created_at) values ('twine-ring','Twine Ring','Three strands of gold, twisted into one.','Three round wires twisted together and joined without a visible seam. The twist catches light in small flashes as your hand moves.','active',96000,'Yellow gold','18K',4.8,'[{"label": "Width", "value": "3 mm"}, {"label": "Construction", "value": "Three-strand twist"}]','Wipe with a soft, dry cloth after wearing. Store separately from other pieces and remove before swimming or using cleaning products.',false,false,now()-interval '90 days') returning id),
i as (insert into public.product_images (product_id,path,alt,position) select p.id, x.path, x.alt, x.n from p, (values ('/samples/twine-ring-1.webp','Twine Ring, sample rendering, front view',1),('/samples/twine-ring-2.webp','Twine Ring, sample rendering in window light',2),('/samples/twine-ring-3.webp','Twine Ring, sample rendering, close up',3)) x(path,alt,n)),
c as (insert into public.product_collections select p.id, c.id from p, public.collections c where c.slug in ('rings','gold-jewellery','gifts'))
insert into public.product_variants (product_id,sku,size,material,price,stock,position) select p.id, x.* from p, (values ('SAMPLE-05-1','5','',null::int,0,1),('SAMPLE-05-2','6','',null::int,5,2),('SAMPLE-05-3','7','',null::int,6,3),('SAMPLE-05-4','8','',null::int,4,4),('SAMPLE-05-5','9','',null::int,9,5)) x(sku,size,material,price,stock,position);

with p as (insert into public.products (slug,name,tagline,description,status,price,metal,purity,weight_grams,specs,care,is_featured,is_bestseller,created_at) values ('daughter-chain','Daughter Chain','A generous oval link with real weight.','Full oval links that lie flat at the collarbone and move like fabric. It is the chain you put on once and leave on.

Finished with a lobster clasp sized to be fastened without help.','active',285000,'Yellow gold','22K',28.5,'[{"label": "Link width", "value": "7 mm"}, {"label": "Clasp", "value": "Lobster"}, {"label": "Finish", "value": "High polish"}]','Wipe with a soft, dry cloth after wearing. Store separately from other pieces and remove before swimming or using cleaning products.',true,true,now()-interval '6 days') returning id),
i as (insert into public.product_images (product_id,path,alt,position) select p.id, x.path, x.alt, x.n from p, (values ('/samples/daughter-chain-1.webp','Daughter Chain, sample rendering, front view',1),('/samples/daughter-chain-2.webp','Daughter Chain, sample rendering in window light',2),('/samples/daughter-chain-3.webp','Daughter Chain, sample rendering, close up',3)) x(path,alt,n)),
c as (insert into public.product_collections select p.id, c.id from p, public.collections c where c.slug in ('necklaces','gold-jewellery'))
insert into public.product_variants (product_id,sku,size,material,price,stock,position) select p.id, x.* from p, (values ('SAMPLE-06-1','42 cm','',null::int,5,1),('SAMPLE-06-2','45 cm','',null::int,6,2),('SAMPLE-06-3','50 cm','',null::int,4,3)) x(sku,size,material,price,stock,position);

with p as (insert into public.products (slug,name,tagline,description,status,price,metal,purity,weight_grams,specs,care,is_featured,is_bestseller,created_at) values ('long-table-chain','Long Table Chain','Slim, elongated links with plenty of air.','Elongated links with open space between them. Clip a pendant to any link, or layer it over something heavier.','active',168000,'Yellow gold','18K',11.2,'[{"label": "Link size", "value": "14 × 5 mm"}, {"label": "Clasp", "value": "Oversized spring ring"}]','Wipe with a soft, dry cloth after wearing. Store separately from other pieces and remove before swimming or using cleaning products.',false,false,now()-interval '15 days') returning id),
i as (insert into public.product_images (product_id,path,alt,position) select p.id, x.path, x.alt, x.n from p, (values ('/samples/long-table-chain-1.webp','Long Table Chain, sample rendering, front view',1),('/samples/long-table-chain-2.webp','Long Table Chain, sample rendering in window light',2),('/samples/long-table-chain-3.webp','Long Table Chain, sample rendering, close up',3)) x(path,alt,n)),
c as (insert into public.product_collections select p.id, c.id from p, public.collections c where c.slug in ('necklaces','gold-jewellery'))
insert into public.product_variants (product_id,sku,size,material,price,stock,position) select p.id, x.* from p, (values ('SAMPLE-07-1','45 cm','',null::int,6,1),('SAMPLE-07-2','50 cm','',null::int,4,2),('SAMPLE-07-3','60 cm','',null::int,9,3)) x(sku,size,material,price,stock,position);

with p as (insert into public.products (slug,name,tagline,description,status,price,metal,purity,weight_grams,specs,care,is_featured,is_bestseller,created_at) values ('medal-pendant','Medal Pendant','A struck disc with engraved rays and a small diamond.','Hand-drawn rays spread from a single diamond at the centre of a raised-edge disc. The reverse is left plain for engraving.','active',192000,'Yellow gold','18K',7.9,'[{"label": "Disc", "value": "18 mm"}, {"label": "Stone", "value": "0.05 ct round diamond"}, {"label": "Chain", "value": "Included, cable link"}]','Wipe with a soft, dry cloth after wearing. Store separately from other pieces and remove before swimming or using cleaning products.',true,true,now()-interval '3 days') returning id),
i as (insert into public.product_images (product_id,path,alt,position) select p.id, x.path, x.alt, x.n from p, (values ('/samples/medal-pendant-1.webp','Medal Pendant, sample rendering, front view',1),('/samples/medal-pendant-2.webp','Medal Pendant, sample rendering in window light',2),('/samples/medal-pendant-3.webp','Medal Pendant, sample rendering, close up',3)) x(path,alt,n)),
c as (insert into public.product_collections select p.id, c.id from p, public.collections c where c.slug in ('necklaces','gold-jewellery','diamond-jewellery','gifts'))
insert into public.product_variants (product_id,sku,size,material,price,stock,position) select p.id, x.* from p, (values ('SAMPLE-08-1','45 cm','',null::int,4,1),('SAMPLE-08-2','50 cm','',null::int,9,2)) x(sku,size,material,price,stock,position);

with p as (insert into public.products (slug,name,tagline,description,status,price,metal,purity,weight_grams,specs,care,is_featured,is_bestseller,created_at) values ('evening-line-necklace','Evening Line Necklace','A continuous line of round diamonds.','Round brilliants in individual collets, hinged one to the next so the line follows the neck without twisting.','active',1180000,'White gold','18K',21.0,'[{"label": "Total carat weight", "value": "9.80 ct"}, {"label": "Clasp", "value": "Tongue clasp with safety catch"}]','Wipe with a soft, dry cloth after wearing. Store separately from other pieces and remove before swimming or using cleaning products.',false,false,now()-interval '40 days') returning id),
i as (insert into public.product_images (product_id,path,alt,position) select p.id, x.path, x.alt, x.n from p, (values ('/samples/evening-line-necklace-1.webp','Evening Line Necklace, sample rendering, front view',1),('/samples/evening-line-necklace-2.webp','Evening Line Necklace, sample rendering in window light',2),('/samples/evening-line-necklace-3.webp','Evening Line Necklace, sample rendering, close up',3)) x(path,alt,n)),
c as (insert into public.product_collections select p.id, c.id from p, public.collections c where c.slug in ('necklaces','diamond-jewellery'))
insert into public.product_variants (product_id,sku,size,material,price,stock,position) select p.id, x.* from p, (values ('SAMPLE-09-1','42 cm','',null::int,0,1)) x(sku,size,material,price,stock,position);

with p as (insert into public.products (slug,name,tagline,description,status,price,metal,purity,weight_grams,specs,care,is_featured,is_bestseller,created_at) values ('morning-bangles','Morning Bangles','A pair of round bangles that chime when they meet.','Sold as a pair, because the sound is half the point. Each bangle is a perfect round with a seamless join.','active',340000,'Yellow gold','18K',32.0,'[{"label": "Section", "value": "4 mm round"}, {"label": "Inner diameter", "value": "58, 62 or 66 mm"}, {"label": "Sold as", "value": "Pair"}]','Wipe with a soft, dry cloth after wearing. Store separately from other pieces and remove before swimming or using cleaning products.',true,true,now()-interval '2 days') returning id),
i as (insert into public.product_images (product_id,path,alt,position) select p.id, x.path, x.alt, x.n from p, (values ('/samples/morning-bangles-1.webp','Morning Bangles, sample rendering, front view',1),('/samples/morning-bangles-2.webp','Morning Bangles, sample rendering in window light',2),('/samples/morning-bangles-3.webp','Morning Bangles, sample rendering, close up',3)) x(path,alt,n)),
c as (insert into public.product_collections select p.id, c.id from p, public.collections c where c.slug in ('bracelets','gold-jewellery','gifts'))
insert into public.product_variants (product_id,sku,size,material,price,stock,position) select p.id, x.* from p, (values ('SAMPLE-10-1','Small','',null::int,3,1),('SAMPLE-10-2','Medium','',null::int,0,2),('SAMPLE-10-3','Large','',null::int,5,3)) x(sku,size,material,price,stock,position);

with p as (insert into public.products (slug,name,tagline,description,status,price,metal,purity,weight_grams,specs,care,is_featured,is_bestseller,created_at) values ('open-cuff','Open Cuff','A flat, polished cuff that opens at the wrist.','A broad ribbon of gold, open at one side so it slips on over the narrow part of the wrist.','active',228000,'Yellow gold','18K',19.4,'[{"label": "Width", "value": "12 mm"}, {"label": "Fit", "value": "Gently adjustable"}]','Wipe with a soft, dry cloth after wearing. Store separately from other pieces and remove before swimming or using cleaning products.',false,false,now()-interval '28 days') returning id),
i as (insert into public.product_images (product_id,path,alt,position) select p.id, x.path, x.alt, x.n from p, (values ('/samples/open-cuff-1.webp','Open Cuff, sample rendering, front view',1),('/samples/open-cuff-2.webp','Open Cuff, sample rendering in window light',2),('/samples/open-cuff-3.webp','Open Cuff, sample rendering, close up',3)) x(path,alt,n)),
c as (insert into public.product_collections select p.id, c.id from p, public.collections c where c.slug in ('bracelets','gold-jewellery'))
insert into public.product_variants (product_id,sku,size,material,price,stock,position) select p.id, x.* from p, (values ('SAMPLE-11-1','','',null::int,2,1)) x(sku,size,material,price,stock,position);

with p as (insert into public.products (slug,name,tagline,description,status,price,metal,purity,weight_grams,specs,care,is_featured,is_bestseller,created_at) values ('kin-bracelet','Kin Bracelet','Our heaviest link, scaled for the wrist.','Large interlocking links with rounded edges that sit comfortably against the skin. Pairs with the Daughter Chain.','active',312000,'Yellow gold','21K',30.6,'[{"label": "Link width", "value": "10 mm"}, {"label": "Clasp", "value": "Hidden box clasp"}]','Wipe with a soft, dry cloth after wearing. Store separately from other pieces and remove before swimming or using cleaning products.',false,true,now()-interval '35 days') returning id),
i as (insert into public.product_images (product_id,path,alt,position) select p.id, x.path, x.alt, x.n from p, (values ('/samples/kin-bracelet-1.webp','Kin Bracelet, sample rendering, front view',1),('/samples/kin-bracelet-2.webp','Kin Bracelet, sample rendering in window light',2),('/samples/kin-bracelet-3.webp','Kin Bracelet, sample rendering, close up',3)) x(path,alt,n)),
c as (insert into public.product_collections select p.id, c.id from p, public.collections c where c.slug in ('bracelets','gold-jewellery'))
insert into public.product_variants (product_id,sku,size,material,price,stock,position) select p.id, x.* from p, (values ('SAMPLE-12-1','17 cm','',null::int,5,1),('SAMPLE-12-2','19 cm','',null::int,6,2)) x(sku,size,material,price,stock,position);

with p as (insert into public.products (slug,name,tagline,description,status,price,metal,purity,weight_grams,specs,care,is_featured,is_bestseller,created_at) values ('evening-line-bracelet','Evening Line Bracelet','Round diamonds in polished gold collets.','A classic line bracelet warmed up with yellow gold collets. Hinged at every stone, with a safety catch on the clasp.','active',545000,'Yellow gold','18K',12.8,'[{"label": "Total carat weight", "value": "3.40 ct"}, {"label": "Clasp", "value": "Tongue clasp with safety catch"}]','Wipe with a soft, dry cloth after wearing. Store separately from other pieces and remove before swimming or using cleaning products.',false,false,now()-interval '8 days') returning id),
i as (insert into public.product_images (product_id,path,alt,position) select p.id, x.path, x.alt, x.n from p, (values ('/samples/evening-line-bracelet-1.webp','Evening Line Bracelet, sample rendering, front view',1),('/samples/evening-line-bracelet-2.webp','Evening Line Bracelet, sample rendering in window light',2),('/samples/evening-line-bracelet-3.webp','Evening Line Bracelet, sample rendering, close up',3)) x(path,alt,n)),
c as (insert into public.product_collections select p.id, c.id from p, public.collections c where c.slug in ('bracelets','diamond-jewellery'))
insert into public.product_variants (product_id,sku,size,material,price,stock,position) select p.id, x.* from p, (values ('SAMPLE-13-1','17 cm','',null::int,6,1),('SAMPLE-13-2','19 cm','',null::int,4,2)) x(sku,size,material,price,stock,position);

with p as (insert into public.products (slug,name,tagline,description,status,price,metal,purity,weight_grams,specs,care,is_featured,is_bestseller,created_at) values ('everyday-hoops','Everyday Hoops','A slender round hoop at just the right size.','Light enough to sleep in, large enough to notice. The hinged post closes with a soft click.','active',72000,'Yellow gold','18K',3.4,'[{"label": "Tube", "value": "2 mm"}, {"label": "Fastening", "value": "Hinged post"}]','Wipe with a soft, dry cloth after wearing. Store separately from other pieces and remove before swimming or using cleaning products.',false,true,now()-interval '18 days') returning id),
i as (insert into public.product_images (product_id,path,alt,position) select p.id, x.path, x.alt, x.n from p, (values ('/samples/everyday-hoops-1.webp','Everyday Hoops, sample rendering, front view',1),('/samples/everyday-hoops-2.webp','Everyday Hoops, sample rendering in window light',2),('/samples/everyday-hoops-3.webp','Everyday Hoops, sample rendering, close up',3)) x(path,alt,n)),
c as (insert into public.product_collections select p.id, c.id from p, public.collections c where c.slug in ('earrings','gold-jewellery','gifts'))
insert into public.product_variants (product_id,sku,size,material,price,stock,position) select p.id, x.* from p, (values ('SAMPLE-14-1','25 mm','',null::int,4,1),('SAMPLE-14-2','35 mm','',null::int,9,2)) x(sku,size,material,price,stock,position);

with p as (insert into public.products (slug,name,tagline,description,status,price,metal,purity,weight_grams,specs,care,is_featured,is_bestseller,created_at) values ('crescent-hoops','Crescent Hoops','Full at the base, tapering to nothing.','A sculptural hoop that swells towards the bottom. Hollow-formed, so it has the volume without the pull.','active',134000,'Yellow gold','18K',9.2,'[{"label": "Diameter", "value": "22 mm"}, {"label": "Widest point", "value": "7 mm"}, {"label": "Construction", "value": "Hollow"}]','Wipe with a soft, dry cloth after wearing. Store separately from other pieces and remove before swimming or using cleaning products.',true,false,now()-interval '5 days') returning id),
i as (insert into public.product_images (product_id,path,alt,position) select p.id, x.path, x.alt, x.n from p, (values ('/samples/crescent-hoops-1.webp','Crescent Hoops, sample rendering, front view',1),('/samples/crescent-hoops-2.webp','Crescent Hoops, sample rendering in window light',2),('/samples/crescent-hoops-3.webp','Crescent Hoops, sample rendering, close up',3)) x(path,alt,n)),
c as (insert into public.product_collections select p.id, c.id from p, public.collections c where c.slug in ('earrings','gold-jewellery'))
insert into public.product_variants (product_id,sku,size,material,price,stock,position) select p.id, x.* from p, (values ('SAMPLE-15-1','','',null::int,5,1)) x(sku,size,material,price,stock,position);

with p as (insert into public.products (slug,name,tagline,description,status,price,metal,purity,weight_grams,specs,care,is_featured,is_bestseller,created_at) values ('point-studs','Point Studs','A matched pair of round brilliants.','Two stones matched for size and colour, set in four claws that all but disappear when worn.','active',298000,'White gold','18K',1.9,'[{"label": "Total carat weight", "value": "1.00 ct"}, {"label": "Fastening", "value": "Screw back"}]','Wipe with a soft, dry cloth after wearing. Store separately from other pieces and remove before swimming or using cleaning products.',false,true,now()-interval '10 days') returning id),
i as (insert into public.product_images (product_id,path,alt,position) select p.id, x.path, x.alt, x.n from p, (values ('/samples/point-studs-1.webp','Point Studs, sample rendering, front view',1),('/samples/point-studs-2.webp','Point Studs, sample rendering in window light',2),('/samples/point-studs-3.webp','Point Studs, sample rendering, close up',3)) x(path,alt,n)),
c as (insert into public.product_collections select p.id, c.id from p, public.collections c where c.slug in ('earrings','diamond-jewellery','gifts'))
insert into public.product_variants (product_id,sku,size,material,price,stock,position) select p.id, x.* from p, (values ('SAMPLE-16-1','','',null::int,5,1)) x(sku,size,material,price,stock,position);

with p as (insert into public.products (slug,name,tagline,description,status,price,metal,purity,weight_grams,specs,care,is_featured,is_bestseller,created_at) values ('dew-drops','Dew Drops','Freshwater pearls on a fine gold hook.','A single round pearl hanging from a hand-bent hook. They move when you do.','active',58000,'Yellow gold','18K',2.7,'[{"label": "Pearl", "value": "9 mm freshwater"}, {"label": "Drop length", "value": "28 mm"}]','Wipe with a soft, dry cloth after wearing. Store separately from other pieces and remove before swimming or using cleaning products.',false,false,now()-interval '25 days') returning id),
i as (insert into public.product_images (product_id,path,alt,position) select p.id, x.path, x.alt, x.n from p, (values ('/samples/dew-drops-1.webp','Dew Drops, sample rendering, front view',1),('/samples/dew-drops-2.webp','Dew Drops, sample rendering in window light',2),('/samples/dew-drops-3.webp','Dew Drops, sample rendering, close up',3)) x(path,alt,n)),
c as (insert into public.product_collections select p.id, c.id from p, public.collections c where c.slug in ('earrings','gifts'))
insert into public.product_variants (product_id,sku,size,material,price,stock,position) select p.id, x.* from p, (values ('SAMPLE-17-1','','',null::int,5,1)) x(sku,size,material,price,stock,position);

-- one example each for the newer departments, so their pages and specifications can be seen working
with p as (insert into public.products (slug,name,tagline,description,status,price,metal,department_id,attributes,created_at) values ('sunday-top-handle','Sunday Top Handle','A structured bag that closes with a gold ring.','Firm sides, one rounded handle and a flap that closes on a ring borrowed from our bangles. It stands up by itself and holds what a day needs.','active',145000,'Calf leather',(select id from public.collections where slug='bags'),'{"colour": "Chestnut", "dimensions": "28 × 21 × 11 cm", "hardware": "Gold-toned metal"}',now()-interval '40 days') returning id),
i as (insert into public.product_images (product_id,path,alt,position) select p.id, x.path, x.alt, x.n from p, (values ('/samples/bag-1.webp','Sunday Top Handle, sample rendering, front view',1),('/samples/bag-2.webp','Sunday Top Handle, sample rendering, close up',2)) x(path,alt,n)),
c as (insert into public.product_collections select p.id, c.id from p, public.collections c where c.slug = 'handbags')
insert into public.product_variants (product_id,sku,stock,position) select p.id, 'SAMPLE-18-1', 3, 1 from p;
with p as (insert into public.products (slug,name,tagline,description,status,price,department_id,attributes,created_at) values ('quarter-past-watch','Quarter Past','A clear dial, two hands and nothing else.','Twelve raised markers on a pale dial, inside a rounded case that catches the light like a band. The strap softens with wear.','active',240000,(select id from public.collections where slug='watches'),'{"brand": "Sample", "movement": "Automatic", "case_material": "Gold-toned steel", "strap_material": "Calf leather", "case_size": "36"}',now()-interval '41 days') returning id),
i as (insert into public.product_images (product_id,path,alt,position) select p.id, x.path, x.alt, x.n from p, (values ('/samples/watch-1.webp','Quarter Past, sample rendering, front view',1),('/samples/watch-3.webp','Quarter Past, sample rendering, close up of the dial',2)) x(path,alt,n)),
c as (insert into public.product_collections select p.id, c.id from p, public.collections c where c.slug = 'womens-watches')
insert into public.product_variants (product_id,sku,color,stock,position) select p.id, x.* from p, (values ('SAMPLE-19-1','Dark brown strap',4,1),('SAMPLE-19-2','Tan strap',2,2)) x(sku,color,stock,position);

update public.products set department_id = (select id from public.collections where slug = 'jewellery') where department_id is null;
-- diamond weight (ct) has its own field, apart from gold purity (K)
update public.products p set diamond_carat = v.ct, specs = (select coalesce(jsonb_agg(s), '[]') from jsonb_array_elements(p.specs) s where s ->> 'label' not ilike '%carat weight%')
from (select id, max(substring(s ->> 'value' from '([0-9]+(?:\.[0-9]+)?) ct')::numeric) ct from public.products, jsonb_array_elements(specs) s group by id) v where v.id = p.id and v.ct > 0;

insert into public.shipping_methods (name, estimate, price, free_over, countries, position) values
('Standard insured delivery', '5 to 8 working days', 2500, 50000, '{}', 1),
('Express insured delivery', '2 to 3 working days', 4500, null, '{}', 2);

insert into public.discounts (code, type, value, min_subtotal) values ('WELCOME10', 'percent', 10, 0);

-- Unpublished on purpose: publish only words a real customer has given you permission to use.
insert into public.testimonials (author, detail, quote, is_published, position) values
('Customer name', 'City', 'Replace this with a real customer quote, then publish it.', false, 1);

insert into public.faqs (topic, question, answer, position) values
('Orders', 'Do I need an account to order?', 'No. You can check out as a guest. An account saves your details and lets you see past orders in one place.', 1),
('Orders', 'Can I change or cancel an order?', 'Once payment has been made, an order cannot be changed or cancelled, so please check your items, sizes and delivery address before you pay. For anything else about your order, contact us with your order number and we will help.', 2),
('Orders', 'How do I track my order?', 'Use the order tracking page with your order number and the email address you ordered with.', 3),
('Pieces', 'What do the numbers on each product mean?', 'They show the fineness of the gold in parts per thousand: 750 is 18K, 875 is 21K, 916 is 22K and 999 is 24K.', 4),
('Pieces', 'How do I find my ring size?', 'Open “Find your ring size” on any ring page. If you are unsure between two sizes, contact us before you order, because a paid order cannot be changed.', 5),
('Pieces', 'How should I look after my jewellery?', 'Wipe it with a soft, dry cloth after wearing, store pieces apart from each other, and take them off before swimming or cleaning.', 6),
('Pieces', 'Are karat and carat the same thing?', 'No. Karat (K) tells you how pure the gold is. Carat (ct) tells you how much a diamond weighs. A piece with both shows them separately.', 7),
('Delivery and returns', 'How much is delivery?', 'Delivery options and prices are shown in your cart and at checkout before you pay.', 8),
('Delivery and returns', 'Can I return an item?', 'Items can be returned only if they are faulty and the fault is attributable to UMMIGOLD. We cannot accept returns because you have changed your mind or no longer want the item.', 9),
('Delivery and returns', 'What should I do if an item arrives faulty or damaged?', 'Tell us within 24 hours of receiving your order. Send your order number and a short description of the fault through our contact page, and we will reply with what to do next.', 10);

insert into public.pages (slug,title,intro,body,is_draft) values ('shipping','Shipping and delivery','How your order gets to you, and what it costs.','## Dispatch

Orders are prepared once payment has been confirmed. You will find the current status of your order at any time on the [order tracking page](/track).

## Delivery options

The options available for your address, with prices and estimated times, are shown at checkout before you pay. Estimates are in working days from dispatch.

## Insurance and signature

Every parcel is insured until it reaches you. Someone will need to sign for it, so please choose an address where a person will be present.

## International orders

Orders sent abroad may be charged import duty or tax by the destination country. These charges are set by local customs and are paid by the recipient.

## If something goes wrong

If an item arrives faulty or damaged, tell us within 24 hours of receiving it. If a parcel is late or missing, [contact us](/contact) with your order number and we will take it up with the carrier.',true);
insert into public.pages (slug,title,intro,body,is_draft) values ('returns','Returns and refunds','What to do if something arrives faulty, and when an item can come back.','## Faulty or damaged items

If an item reaches you faulty or damaged, tell us **within 24 hours of receiving your order**. The 24 hours start when the item is in your hands.

[Report a faulty item](/contact?subject=Faulty%20item) with your order number and a short description of the fault. We will reply and tell you what to do next.

## When an item can be returned

We accept a return only when both of these are true:

- The item is faulty.
- The fault is attributable to UMMIGOLD.

## Changes of mind

We cannot accept a return because you have changed your mind or no longer want the item. If you are unsure about a size, a material or a detail, [ask us](/contact) before you order and we will help you choose.

## Changes and cancellations

Once payment has been made, an order cannot be changed or cancelled. Please check your items, sizes and delivery address before you pay.

## Other questions about an order

[Contact us](/contact) with your order number and we will help.',false);
insert into public.pages (slug,title,intro,body,is_draft) values ('privacy','Privacy policy','What we collect, why, and the choices you have.','## What we collect

- **Order details:** your name, email, phone number, delivery address and what you bought.
- **Account details:** your name, email and password if you create an account. Passwords are stored in encrypted form and we cannot read them.
- **Messages:** anything you send through our contact form.
- **Cart and wishlist:** kept against a cookie so they are still there when you return.

## How we use it

We use your details to process and deliver orders, answer questions, and send the newsletter if you signed up for it.

## Payments

Card details are entered on our payment provider''s page. We never see or store your full card number.

## Who we share it with

Only the companies needed to run the shop: our hosting, payment, email and delivery providers. We do not sell your information.

## Cookies

We use essential cookies only: one for your cart and wishlist, and one to keep you signed in.

## Your choices

You can ask for a copy of your information, ask us to correct it, or ask us to delete it. [Contact us](/contact) and we will help.',true);
insert into public.pages (slug,title,intro,body,is_draft) values ('terms','Terms and conditions','The terms that apply when you buy from us.','## Orders

Your order is an offer to buy. It is accepted when we confirm payment and begin preparing it. If we cannot fulfil an order we will tell you and refund you in full.

## Prices

Prices are shown in the currency displayed on the site. Delivery is added at checkout. If a price is clearly wrong because of an error, we will contact you before going further.

## Product information

We describe weight, fineness and stones as accurately as we can. Handmade pieces vary slightly, and colours can look different on screen.

## Payment

Pieces are reserved when you place an order and sent once payment has cleared. Unpaid orders may be cancelled and the pieces returned to stock.

## Changes and cancellations

Once payment has been made, an order cannot be changed or cancelled. You can still [contact us](/contact) for help with anything else about your order.

## Faulty items and returns

Tell us within 24 hours of receiving your order if an item is faulty or damaged. Items can be returned only if they are faulty and the fault is attributable to UMMIGOLD. The full policy is on our [returns page](/policies/returns).

## Ownership and risk

A piece becomes yours when it has been paid for in full. Responsibility for it passes to you on delivery.

## Using this site

The text, design and photography on this site belong to UMMIGOLD JEWELRY and may not be reused without permission.

## Contact

Questions about these terms can be sent through our [contact page](/contact).',true);

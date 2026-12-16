import sys,zipfile,json,uuid
from pathlib import Path
meta=dict(uid=str(uuid.uuid4()),id='ExampleMod',name='BL Maker Demo',version='1.0.0',authors=[dict(name='BL Maker')],category='Itens',license='MIT',updated='2026-12-16',blVersion=3,gameVersion=[301720,301720],dependencies=[],summary='Starter project')
with zipfile.ZipFile(sys.argv[1],'w',zipfile.ZIP_DEFLATED) as z:
 z.writestr('manifest.json',json.dumps(meta))
 z.writestr('ExampleMod.cs','using Terraria.ModLoader;\nnamespace ExampleMod;\npublic class ExampleMod : Mod { public override void Load() { } }\n')
 z.writestr('Content/Items/DemoItem.cs','using Terraria.ModLoader;\nnamespace ExampleMod.Content.Items;\npublic class DemoItem : ModItem { public override void SetDefaults() { Item.width = 16; Item.height = 16; } }\n')
 z.writestr('license.md',Path('LICENSE').read_text() if Path('LICENSE').exists() else 'BL Maker demo: MIT. See the repository license.')
 z.write('logo.png','icon.png');z.write('logo.png','Content/Items/DemoItem.png')
 for group,name in [('Items','Item'),('Items/Weapons','Staff'),('Items/Consumables','HealingPotion'),('Items/Tools','Pickaxe'),('Items/Accessories','Shield'),('Items/Weapons','Sword'),('NPCs','CustomAISlimeNPC'),('Projectiles','ArrowProjectile'),('Tiles','Block'),('Walls','Wall'),('Buffs','DefenseBuff')]:z.write('logo.png',f'Content/{group}/Example{name}.png')

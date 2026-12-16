<div align="center">

# 🐰 BL Maker

### Create Terraria mods visually, directly on Android.

An unofficial, open-source visual mod development tool for Bunny Loader.

![Platform](https://img.shields.io/badge/Platform-Android-3DDC84?logo=android&logoColor=white)
![Version](https://img.shields.io/badge/Version-1.4.0-blue)
![License](https://img.shields.io/badge/License-MIT-yellow)
![Language](https://img.shields.io/badge/Language-JavaScript-F7DF1E?logo=javascript&logoColor=black)
![Java](https://img.shields.io/badge/Java-Android-orange)
![Offline](https://img.shields.io/badge/Offline-Supported-success)

![GitHub Stars](https://img.shields.io/github/stars/Gunanguuu/BL-Maker?style=social)
![GitHub Forks](https://img.shields.io/github/forks/Gunanguuu/BL-Maker?style=social)
![GitHub Issues](https://img.shields.io/github/issues/Gunanguuu/BL-Maker)
![GitHub Downloads](https://img.shields.io/github/downloads/Gunanguuu/BL-Maker/total)

[Releases](https://github.com/Gunanguuu/BL-Maker/releases) •
[Report a Bug](https://github.com/Gunanguuu/BL-Maker/issues/new) •
[Request a Feature](https://github.com/Gunanguuu/BL-Maker/issues/new)

</div>

---

## 📖 About

BL Maker is an open-source Android application designed to simplify
Terraria mod development for Bunny Loader.

It provides a visual block-based programming environment that allows
users to create and edit mods without extensive C# programming knowledge.

The project aims to make mod development accessible to mobile users,
beginners, and creators without access to a desktop computer.

The editor currently features a primarily Chinese user interface.

## ✨ Features

### 🧩 Visual Programming

- Scratch-style drag-and-drop block programming
- Nested conditions and loops
- Event-based programming
- Automatic C# code generation
- C# parsing and conversion into editable blocks
- Editable fallback blocks for unsupported C# statements
- Workspace zoom, undo, and redo

### 📦 Mod Management

- Create new mod projects
- Import and export `.bl` packages
- Manage multiple projects
- Edit source code directly
- Local offline storage

### 🛠️ Content Creation

- Items and accessories
- NPCs and bosses
- Projectiles
- Buffs and debuffs
- Tiles and walls
- Crafting recipes
- Player effects and world systems

### 🎨 Pixel Art Editor

- Built-in pixel drawing tools
- Pencil, eraser, and color picker
- Undo and redo
- PNG, JPEG, WebP, BMP, and GIF import
- Automatic PNG conversion
- Transparency support

### 🔊 Audio System

- Custom sound effect importing
- Audio preview
- WAV conversion
- Vanilla sound selection
- Sound playback blocks

### 📚 API & Vanilla ID Browser

- Searchable Bunny Loader API catalog
- Chinese API labels
- Original English C# identifiers
- 56 vanilla ID categories
- Over 12,000 vanilla ID constants
- Over 700 selectable vanilla sound entries
- Search by name or numeric ID where available

---

## 🚀 Getting Started

### Requirements

- Android 8.0 (API 26) or newer
- A recent Android System WebView
- Bunny Loader for compiling and running exported mods

### Usage

1. Install BL Maker.
2. Create a new project or import an existing `.bl` file.
3. Add or edit mod content.
4. Build logic using visual programming blocks.
5. Edit textures and sound effects.
6. Save and export your mod.
7. Compile and test the exported mod in Bunny Loader.

## 🏗️ Building from Source

### Requirements

- Linux
- JDK 17
- Python 3
- Android SDK Platform 34
- Android SDK Build Tools 34.0.0

### Clone the Repository

```bash
git clone https://github.com/Gunanguuu/BL-Maker.git
cd BL-Maker
```

### Build

Configure the `ANDROID_HOME` environment variable, then run:

```bash
bash build-android.sh
```

For additional information, see [BUILD.md](BUILD.md).

The public source distribution includes a simplified example
project and placeholder assets.

## ⚙️ Technology Stack

| Technology | Purpose |
|---|---|
| Java | Android application shell |
| JavaScript | Editor and application logic |
| HTML / CSS | User interface |
| Blockly | Visual programming |
| Tree-sitter | C# source code parsing |
| WebAssembly | Language parsing runtime |
| fflate | Mod package compression |
| IndexedDB | Local project storage |

## 🗺️ Roadmap

- [x] Visual block programming
- [x] C# code generation
- [x] C# source parsing
- [x] Mod package importing and exporting
- [x] Pixel art editor
- [x] Custom sound effects
- [x] Vanilla ID browser
- [x] Bunny Loader API browser
- [ ] Dedicated boss music editor
- [ ] Advanced NPC and boss AI editor
- [ ] Animation editor
- [ ] Multilingual user interface
- [ ] Improved C# compatibility
- [ ] Automated release builds
- [ ] Additional documentation and tutorials

## ⚠️ Known Limitations

- Not every C# statement can be converted into visual blocks.
- Complex code may remain as editable C# snippets.
- Some API combinations require manual configuration.
- Generated mods should be compiled and tested in Bunny Loader.
- The public source package does not include all original example assets.

## 🤝 Contributing

Contributions are welcome!

You can help by:

- Reporting bugs
- Suggesting new features
- Improving documentation
- Translating the interface
- Improving C# parsing
- Expanding visual programming blocks
- Testing compatibility with Bunny Loader

Feel free to open an issue or submit a pull request.

## 📜 License

BL Maker is released under the [MIT License](LICENSE).

Third-party libraries, assets, and other components remain
subject to their respective licenses.

## ❤️ Acknowledgments

- Bunny Loader
- tModLoader
- Google Blockly
- Tree-sitter
- Lucide
- fflate
- The Terraria modding community

## Disclaimer

BL Maker is an independent, unofficial project.

It is not affiliated with or endorsed by Re-Logic,
Bunny Loader, or tModLoader.

Terraria and its associated trademarks belong to
their respective owners.

---

<div align="center">

**Made for the mobile Terraria modding community.**

If you find this project useful, consider giving it a ⭐!

</div>

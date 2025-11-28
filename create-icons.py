#!/usr/bin/env python3
"""
Simple PWA Icon Generator
Creates basic placeholder icons for SimpleDo PWA
"""

def create_svg_icon(size):
    """Create an SVG icon with checkmark and list"""
    return f'''<svg xmlns="http://www.w3.org/2000/svg" width="{size}" height="{size}" viewBox="0 0 512 512">
  <rect width="512" height="512" fill="#667eea"/>
  <g stroke="white" fill="none" stroke-linecap="round" stroke-linejoin="round">
    <rect x="96" y="128" width="320" height="320" rx="16" stroke-width="24"/>
    <line x1="96" y1="200" x2="416" y2="200" stroke-width="24"/>
    <polyline points="128,160 192,224 384,96" stroke-width="40"/>
  </g>
</svg>'''

def main():
    """Generate icons using SVG (no dependencies required)"""
    import os

    output_dir = 'frontend'

    # Create SVG icons that browsers can use directly
    for size in [192, 512]:
        filename = f'icon-{size}.svg'
        filepath = os.path.join(output_dir, filename)

        with open(filepath, 'w') as f:
            f.write(create_svg_icon(size))

        print(f'Created {filepath}')

    print('\nNote: SVG icons created. For PNG icons, you can:')
    print('1. Open generate-icons.html in a browser and download the PNGs')
    print('2. Use an online SVG to PNG converter')
    print('3. Install Pillow (pip install Pillow) and use a conversion script')
    print('\nFor now, update manifest.json to use .svg instead of .png')

if __name__ == '__main__':
    main()

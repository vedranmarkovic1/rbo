from PIL import Image
import numpy as np

import os, glob

matches = glob.glob("/tmp/**/public/images/rbo-grb-original.png", recursive=True)
if not matches:
    matches = glob.glob("**/public/images/rbo-grb-original.png", recursive=True)
if not matches:
    raise FileNotFoundError("Cannot find rbo-grb-original.png")

input_path = matches[0]
output_path = input_path.replace("rbo-grb-original.png", "rbo-grb.png")
print(f"Input: {input_path}")
print(f"Output: {output_path}")

img = Image.open(input_path).convert("RGBA")
data = np.array(img)

# White and near-white pixels become transparent
r, g, b, a = data[:,:,0], data[:,:,1], data[:,:,2], data[:,:,3]
threshold = 240
white_mask = (r > threshold) & (g > threshold) & (b > threshold)
data[white_mask, 3] = 0

# Smooth edges - make near-white pixels semi-transparent
edge_threshold = 220
edge_mask = (r > edge_threshold) & (g > edge_threshold) & (b > edge_threshold) & ~white_mask
brightness = (r[edge_mask].astype(float) + g[edge_mask].astype(float) + b[edge_mask].astype(float)) / 3.0
alpha_values = ((255.0 - brightness) / (255.0 - edge_threshold) * 255).astype(np.uint8)
data[edge_mask, 3] = alpha_values

result = Image.fromarray(data)
result.save(output_path, "PNG")
print("Background removed successfully. Saved to public/images/rbo-grb.png")

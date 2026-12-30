#!/bin/sh
# mux.sh <папка кадров> <трек.mp3> <выход.mp4> [crf]
ffmpeg -y -v error -framerate 24 -i "$1/%05d.jpg" -i "$2" -c:v libx264 -preset slow -crf "${4:-18}" -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 -vf scale=out_color_matrix=bt709:out_range=tv -c:a aac -b:a 256k -shortest -movflags +faststart "$3"

"""Brotli for fontTools through node (this machine has no Python brotli)."""
import subprocess
MODE_GENERIC, MODE_TEXT, MODE_FONT = 0, 1, 2
class error(Exception): pass
def compress(data, mode=0, quality=11, lgwin=22, lgblock=0):
    js = "const z=require('zlib');const b=[];process.stdin.on('data',d=>b.push(d)).on('end',()=>process.stdout.write(z.brotliCompressSync(Buffer.concat(b),{params:{[z.constants.BROTLI_PARAM_MODE]:2,[z.constants.BROTLI_PARAM_QUALITY]:11}})))"
    return subprocess.run(["node", "-e", js], input=bytes(data), capture_output=True, check=True).stdout
def decompress(data):
    return subprocess.run(["node", "-e", "const z=require('zlib');const b=[];process.stdin.on('data',d=>b.push(d)).on('end',()=>process.stdout.write(z.brotliDecompressSync(Buffer.concat(b))))"], input=bytes(data), capture_output=True, check=True).stdout

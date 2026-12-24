"""Finds a record's folder and reads how it is made."""
import os, runpy, sys
sys.dont_write_bytecode=True
ROOT=os.environ.get('RECORDS') or os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'_records')
def read(name):
    folder=os.path.join(ROOT,name); made=os.path.join(folder,'making.py')
    if not os.path.exists(made): sys.exit(f'No {made}. A record is a folder in _records: README.md there says what goes in it.')
    return folder,runpy.run_path(made)

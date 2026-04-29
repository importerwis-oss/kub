import pandas as pd

def carregar_dados(caminho, n_linhas=None):
    colspecs = [
        (5, 7),
        (62, 63),
        (63, 66),
        (434, 446)
    ]

    nomes = ["uf", "sexo", "idade", "rendimento"]

    df = pd.read_fwf(
        caminho,
        colspecs=colspecs,
        names=nomes,
        nrows=n_linhas,
        dtype=str,
        encoding="latin-1"
    )

    for col in nomes:
        df[col] = pd.to_numeric(df[col], errors="coerce")

    df["rendimento"] = df["rendimento"] / 100

    return df
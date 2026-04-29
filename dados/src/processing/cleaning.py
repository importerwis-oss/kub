def limpar_dados(df):
    df = df[df["idade"] >= 14]
    df = df[df["sexo"].isin([1, 2])]
    df = df[df["rendimento"] >= 0]
    df = df[df["rendimento"] <= df["rendimento"].quantile(0.99)]
    return df
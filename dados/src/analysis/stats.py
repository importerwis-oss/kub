def resumo_estatistico(df):
    return {
        "shape": df.shape,
        "describe": df.describe().to_dict()
    }
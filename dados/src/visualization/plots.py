import matplotlib.pyplot as plt

def plot_idade(df):
    plt.hist(df["idade"], bins=30)
    plt.title("Distribuição de Idade")
    plt.show()
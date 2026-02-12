#include <iostream>
#include <vector>
#include <string>
#include <iomanip> 

using namespace std;

struct Elemento {
    string nombre;
    string simbolo;
    string valencia;
    double pesoAtomico;
};

struct Petroquimico {
    string nombre;
    string uso;
};

void imprimirLinea() {
    cout << "----------------------------------------------------------------" << endl;
}


void mostrarElementos(const string& titulo, const vector<Elemento>& lista) {
    cout << "\n=== " << titulo << " ===" << endl;
    imprimirLinea();

    cout << left << setw(15) << "Nombre" 
         << setw(10) << "Simbolo" 
         << setw(15) << "Valencia" 
         << setw(15) << "Peso Atomico" << endl;
    imprimirLinea();

    for (const auto& el : lista) {
        cout << left << setw(15) << el.nombre 
             << setw(10) << el.simbolo 
             << setw(15) << el.valencia 
             << setw(15) << el.pesoAtomico << endl;
    }
    imprimirLinea();
}

void mostrarPetroquimicos(const vector<Petroquimico>& lista) {
    cout << "\n=== PRODUCTOS PETROQUIMICOS COMUNES ===" << endl;
    imprimirLinea();
    cout << left << setw(20) << "Producto" 
         << setw(40) << "Uso Principal" << endl;
    imprimirLinea();

    for (const auto& prod : lista) {
        cout << left << setw(20) << prod.nombre 
             << setw(40) << prod.uso << endl;
    }
    imprimirLinea();
}

void cargarDatos(vector<Elemento>& metales, vector<Elemento>& noMetales, vector<Petroquimico>& petroquimicos) {
    metales = {
        {"Litio", "Li", "1", 6.94},
        {"Sodio", "Na", "1", 22.99},
        {"Magnesio", "Mg", "2", 24.30},
        {"Aluminio", "Al", "3", 26.98},
        {"Potasio", "K", "1", 39.09},
        {"Calcio", "Ca", "2", 40.07},
        {"Hierro", "Fe", "2, 3", 55.84},
        {"Cobre", "Cu", "1, 2", 63.54},
        {"Zinc", "Zn", "2", 65.38},
        {"Plata", "Ag", "1", 107.86},
        {"Oro", "Au", "1, 3", 196.96},
        {"Mercurio", "Hg", "1, 2", 200.59}
    };

    noMetales = {
        {"Hidrogeno", "H", "1", 1.008},
        {"Helio", "He", "0", 4.00},
        {"Carbono", "C", "2, 4", 12.01},
        {"Nitrogeno", "N", "1,3,5", 14.00},
        {"Oxigeno", "O", "2", 15.99},
        {"Fluor", "F", "1", 18.99},
        {"Neon", "Ne", "0", 20.17},
        {"Fosforo", "P", "3, 5", 30.97},
        {"Azufre", "S", "2,4,6", 32.06},
        {"Cloro", "Cl", "1,3,5,7", 35.45}
    };

    petroquimicos = {
        {"Etileno", "Plásticos (PE), bolsas, juguetes"},
        {"Propileno", "Envases, autopartes, fibras textiles"},
        {"Benceno", "Nylon, poliestireno, detergentes"},
        {"Metanol", "Solventes, anticongelantes, combustible"},
        {"Tolueno", "Pinturas, adhesivos, explosivos (TNT)"},
        {"Butadieno", "Caucho sintético, neumáticos"},
        {"Xileno", "Botellas de plástico (PET), poliéster"}
    };
}

int main() {
    // Listas para almacenar los datos
    vector<Elemento> metales;
    vector<Elemento> noMetales;
    vector<Petroquimico> petroquimicos;

    // Cargar la información
    cargarDatos(metales, noMetales, petroquimicos);

    int opcion;

    do {
        cout << "\n=== SISTEMA DE INFORMACION QUIMICA ===" << endl;
        cout << "1. Ver Metales (Tabla Periodica)" << endl;
        cout << "2. Ver No Metales (Tabla Periodica)" << endl;
        cout << "3. Ver Productos Petroquimicos y Usos" << endl;
        cout << "4. Salir" << endl;
        cout << "Seleccione una opcion: ";
        cin >> opcion;

        // Limpiar pantalla
        #ifdef _WIN32
            system("cls");
        #else
            system("clear");
        #endif

        switch (opcion) {
            case 1:
                mostrarElementos("METALES", metales);
                break;
            case 2:
                mostrarElementos("NO METALES", noMetales);
                break;
            case 3:
                break;
            default:
                cout << "Opcion no valida. Intente de nuevo." << endl;
        }

    } while (opcion != 4);

    return 0;
}
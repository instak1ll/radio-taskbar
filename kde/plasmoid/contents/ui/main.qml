// Esqueleto de la fase 2 (KDE Plasma 6). No se instala Plasma en la fase 1.
// Es a proposito pequeño: el contrato HTTP está cerrado en ../../README.md y
// lo que falta es el menú completo, no el motor.
import QtQuick
import QtQuick.Controls
import QtQuick.Layouts
import org.kde.plasma.plasmoid
import org.kde.kirigami as Kirigami

PlasmoidItem {
    id: raiz
    preferredRepresentation: compactRepresentation

    property string nombre: "Radio Taskbar"
    property bool sonando: false
    property int volumen: 70
    property bool enLinea: false

    function pedirEstado() {
        const xhr = new XMLHttpRequest();
        xhr.open("GET", "http://127.0.0.1:4875/api/estado");
        xhr.onreadystatechange = function () {
            if (xhr.readyState !== XMLHttpRequest.DONE)
                return;
            if (xhr.status !== 200) {
                raiz.enLinea = false;
                return;
            }
            const datos = JSON.parse(xhr.responseText);
            raiz.enLinea = true;
            raiz.nombre = datos.corto || datos.nombre || "Radio Taskbar";
            raiz.sonando = datos.sonando === true;
            raiz.volumen = datos.volumen;
        };
        xhr.send();
    }

    function accion(nombreAccion, extra) {
        const cuerpo = Object.assign({ accion: nombreAccion }, extra || {});
        const xhr = new XMLHttpRequest();
        xhr.open("POST", "http://127.0.0.1:4875/api/accion");
        xhr.setRequestHeader("Content-Type", "application/json");
        xhr.onreadystatechange = function () {
            if (xhr.readyState === XMLHttpRequest.DONE)
                raiz.pedirEstado();
        };
        xhr.send(JSON.stringify(cuerpo));
    }

    Timer {
        interval: 1000
        running: true
        repeat: true
        onTriggered: raiz.pedirEstado()
    }

    compactRepresentation: MouseArea {
        implicitWidth: fila.implicitWidth + Kirigami.Units.smallSpacing * 2
        implicitHeight: Kirigami.Units.iconSizes.small

        RowLayout {
            id: fila
            anchors.centerIn: parent
            spacing: Kirigami.Units.smallSpacing
            Kirigami.Icon {
                source: raiz.sonando ? "media-playback-pause" : "media-playback-start"
                implicitWidth: Kirigami.Units.iconSizes.small
                implicitHeight: Kirigami.Units.iconSizes.small
            }
            Text {
                text: raiz.nombre
                color: Kirigami.Theme.textColor
                elide: Text.ElideRight
                font.pixelSize: Kirigami.Theme.smallFont.pixelSize
            }
        }

        onClicked: raiz.expanded = !raiz.expanded
        onPressAndHold: raiz.accion("alternar")
    }

    fullRepresentation: ColumnLayout {
        implicitWidth: Kirigami.Units.gridUnit * 18
        spacing: Kirigami.Units.smallSpacing
        Text {
            text: raiz.nombre
            font.bold: true
            color: Kirigami.Theme.textColor
        }
        Text {
            text: raiz.sonando ? "Sonando" : "En pausa"
            color: Kirigami.Theme.disabledTextColor
        }
        RowLayout {
            Button {
                text: raiz.sonando ? "Pausa" : "Play"
                onClicked: raiz.accion("alternar")
            }
            Button {
                text: "Siguiente"
                onClicked: raiz.accion("siguiente")
            }
        }
        Text {
            text: raiz.enLinea ? "Motor conectado" : "Sin conexión con el motor"
            color: Kirigami.Theme.disabledTextColor
        }
    }
}
